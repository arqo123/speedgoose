import { Document } from 'mongoose';
import { getConfig } from './commonUtils';
import { createDocument, DocumentConstructor, isMongooseDocument, markAsPopulatedDocument, PopulatedPath } from './mongooseUtils';

type PopulateOptions = Record<string | symbol, unknown>;

type DocumentInternals = Document & {
    $__: { selected?: Record<string, unknown>; populated?: Record<string, { value: unknown; options?: PopulateOptions }>; wasPopulated?: PopulateOptions; defaults?: boolean };
    $$populatedVirtuals?: Record<string, unknown>;
    $isSubdocument?: boolean;
    _doc: Record<string, unknown>;
};

type BinaryLike = { _bsontype: 'Binary'; sub_type: number; value(): Uint8Array };

/**
 * State of one copy. `copies` maps every object copied so far to its copy, so an object that appears twice is copied
 * once and stays shared in the copy. `toDocuments` is the direction: false while a value goes into the cache
 * (documents become snapshots), true while it is read back (snapshots become documents).
 */
type CopyContext = { copies: WeakMap<object, unknown>; toDocuments: boolean };

// toObject() options that give the raw stored data: no user transforms, getters or virtuals, fields outside the schema
// included, and populated documents kept. Maps are flattened because otherwise the Map would still point to the
// original values.
const RAW_DATA_OPTIONS = {
    transform: false,
    virtuals: false,
    getters: false,
    depopulate: false,
    versionKey: true,
    minimize: false,
    flattenMaps: true,
    flattenObjectIds: false,
    flattenUUIDs: false,
    useProjection: false,
    schemaFieldsOnly: false,
} as const;

// Populate options that hold documents: the populated ones, and for a populated virtual all parent documents of the
// query. Mongoose doesn't use them once the populate is done, and a snapshot must not keep them.
const DOCUMENT_REFERENCES = ['docs', '_docs', '_childDocs'];

// Saved once at load time. This code runs for every object of every cached read, and inside a vm context (such as
// Jest) each lookup of a global like `Object` or `Date` is slow.
const { getPrototypeOf, keys: getOwnKeys } = Object;
const objectPrototype = Object.prototype;
const { isArray } = Array;
const { isView: isArrayBufferView } = ArrayBuffer;
const DateClass = Date;
const RegExpClass = RegExp;
const MapClass = Map;
const SetClass = Set;

/**
 * What the in-memory cache keeps instead of a document: its plain data, taken once with toObject(), and what the data
 * alone doesn't tell: the class, the fields the query selected, the populated paths and the populated virtuals.
 * Populated documents inside `data` are snapshots too. Every read builds new documents from it (see restoreDocument).
 */
class DocumentSnapshot {
    data: Record<string, unknown> = {};
    populated: PopulatedPath[] = [];
    populatedVirtuals?: Record<string, unknown>;
    // Set when the document was loaded by populate() (see markAsPopulatedDocument).
    populatedMark?: PopulateOptions;
    // False when the query ran with `defaults: false`.
    defaults?: false;

    constructor(
        readonly DocumentClass: DocumentConstructor,
        readonly selected: Record<string, unknown> | undefined,
        readonly isNew: boolean,
    ) {}
}

// A plain object created in another vm context has that context's Object.prototype. We still treat it as plain.
const isPlainObjectPrototype = (prototype: object | null): boolean => prototype === objectPrototype || prototype === null || getPrototypeOf(prototype) === null;

const isPlainObject = (value: object): boolean => isPlainObjectPrototype(getPrototypeOf(value));

const isPlainOptions = (value: unknown): value is PopulateOptions => value !== null && typeof value === 'object' && isPlainObject(value);

const isBsonValue = (value: object): value is { _bsontype: string } => typeof (value as { _bsontype?: unknown })._bsontype === 'string';

// ObjectId, Decimal128, Long, etc. can't be changed, so sharing them is safe. Binary (and UUID) hold bytes that can change, so we copy them.
const copyBsonValue = (value: { _bsontype: string }): unknown => {
    if (value._bsontype !== 'Binary') return value;

    const binary = value as BinaryLike;
    const BinaryClass = binary.constructor as new (bytes: Uint8Array, subType: number) => unknown;
    return new BinaryClass(Uint8Array.from(binary.value()), binary.sub_type);
};

const copyArrayBufferView = (value: ArrayBufferView): ArrayBufferView => {
    if (Buffer.isBuffer(value)) return Buffer.from(value);
    if (value instanceof DataView) return new DataView(value.buffer.slice(value.byteOffset, value.byteOffset + value.byteLength));

    const TypedArrayClass = value.constructor as new (source: ArrayBufferView) => ArrayBufferView;
    return new TypedArrayClass(value);
};

/** A copy of mongoose's populate options for one path, without the documents mongoose keeps in them during populate. */
export const copyPopulateOptions = (options?: PopulateOptions): PopulateOptions | undefined => {
    if (!options) return options;

    // Spread keeps symbol keys, which mongoose uses to remember the populated model.
    const copy = { ...options };
    for (const key of DOCUMENT_REFERENCES) delete copy[key];
    // For a populated virtual, the populate options sit one level down and hold documents too.
    if (isPlainOptions(copy.options)) copy.options = copyPopulateOptions(copy.options);
    return copy;
};

// A key named `__proto__` (possible in JSON) would change the copy's prototype if simply assigned.
const setOwnValue = (target: Record<string, unknown>, key: string, value: unknown): void => {
    if (key === '__proto__') Object.defineProperty(target, key, { value, writable: true, enumerable: true, configurable: true });
    else target[key] = value;
};

const copyPlainObject = (value: Record<string, unknown>, prototype: object | null, context: CopyContext): Record<string, unknown> => {
    const copy: Record<string, unknown> = prototype === objectPrototype ? {} : Object.create(prototype);
    context.copies.set(value, copy);
    for (const key of getOwnKeys(value)) setOwnValue(copy, key, copyValue(value[key], context));
    return copy;
};

/**
 * toObject() copies plain objects, arrays and Dates, but returns other values (such as a BSON Binary inside a Mixed
 * field) as they are. This replaces those values in `data` with copies, so `data` shares nothing with the document.
 */
const detachSharedLeaves = (data: unknown, context: CopyContext, walked = new WeakSet<object>()): void => {
    // toObject() keeps a cycle in Mixed data as a cycle, so each container is walked once.
    if (data === null || typeof data !== 'object' || walked.has(data)) return;
    walked.add(data);
    const container = data as Record<string, unknown>;
    for (const key of getOwnKeys(container)) {
        const item = container[key];
        if (item === null || typeof item !== 'object' || item instanceof DateClass) continue;
        if (isArray(item) || isPlainObject(item)) detachSharedLeaves(item, context, walked);
        else setOwnValue(container, key, copyValue(item, context));
    }
};

/**
 * toObject() turns populated documents into plain data inside `data`. This walks the document next to `data` and
 * replaces that plain data with snapshots of the populated documents, made from the same plain data, so that a read
 * can build real populated documents again.
 */
const snapshotPopulatedDocuments = (source: unknown, data: unknown, context: CopyContext, walked: WeakSet<object>): unknown => {
    if (source === null || typeof source !== 'object' || data === null || typeof data !== 'object') return data;

    if (isMongooseDocument(source)) {
        const document = source as DocumentInternals;
        if (!document.$isSubdocument) return snapshotDocument(document, context, data as Record<string, unknown>);
        snapshotPopulatedDocumentsInObject(document._doc, data as Record<string, unknown>, context, walked);
        return data;
    }

    // A cycle in Mixed data would otherwise be followed forever.
    if (walked.has(source)) return data;
    walked.add(source);
    if (isArray(source)) {
        const items = data as unknown[];
        source.forEach((item, index) => {
            items[index] = snapshotPopulatedDocuments(item, items[index], context, walked);
        });
    } else if (source instanceof MapClass) {
        const entries = data as Record<string, unknown>;
        for (const [key, value] of source) setOwnValue(entries, key, snapshotPopulatedDocuments(value, entries[key], context, walked));
    } else if (isPlainObject(source)) {
        snapshotPopulatedDocumentsInObject(source as Record<string, unknown>, data as Record<string, unknown>, context, walked);
    }

    return data;
};

const snapshotPopulatedDocumentsInObject = (source: Record<string, unknown>, data: Record<string, unknown>, context: CopyContext, walked = new WeakSet<object>()): void => {
    for (const key of getOwnKeys(source)) {
        if (key in data) setOwnValue(data, key, snapshotPopulatedDocuments(source[key], data[key], context, walked));
    }
};

/**
 * Takes the snapshot of a document. A populated document gets the plain data its parent's toObject() already made of
 * it as `data`, so it isn't converted a second time.
 */
const snapshotDocument = (source: DocumentInternals, context: CopyContext, data?: Record<string, unknown>): DocumentSnapshot => {
    const known = context.copies.get(source);
    if (known) return known as DocumentSnapshot;

    const snapshot = new DocumentSnapshot(source.constructor as DocumentConstructor, source.$__.selected, source.isNew);
    context.copies.set(source, snapshot);

    if (!data) {
        data = source.toObject(RAW_DATA_OPTIONS) as Record<string, unknown>;
        detachSharedLeaves(data, context);
    }
    const populated = Object.entries(source.$__.populated ?? {});
    if (populated.length > 0) {
        snapshotPopulatedDocumentsInObject(source._doc, data, context);
        snapshot.populated = populated.map(([path, { value, options }]) => ({ path, value: copyValue(value, context), options: copyPopulateOptions(options) }));
    }
    snapshot.data = data;
    if (source.$$populatedVirtuals) snapshot.populatedVirtuals = copyValue(source.$$populatedVirtuals, context);
    if (source.$__.wasPopulated) snapshot.populatedMark = { ...source.$__.wasPopulated };
    if (source.$__.defaults === false) snapshot.defaults = false;

    return snapshot;
};

/**
 * Builds a new document from a snapshot, the same way the Redis strategy builds one from cached JSON (createDocument),
 * and then restores the populated virtuals.
 */
const restoreDocument = (snapshot: DocumentSnapshot, context: CopyContext): Document => {
    // Copying the data also builds the populated documents inside it from their snapshots.
    const data = copyPlainObject(snapshot.data, objectPrototype, context);
    const populated = snapshot.populated.map(({ path, value, options }) => ({ path, value: copyValue(value, context), options: copyPopulateOptions(options) }));
    const document = createDocument(snapshot.DocumentClass, data, { selected: snapshot.selected, populated, defaults: snapshot.defaults }) as DocumentInternals;
    // Registered before the populated virtuals are copied, in case one of them points back to this document.
    context.copies.set(snapshot, document);
    if (snapshot.populatedVirtuals) document.$$populatedVirtuals = copyValue(snapshot.populatedVirtuals, context);
    if (snapshot.populatedMark) markAsPopulatedDocument(document, { ...snapshot.populatedMark });
    document.isNew = snapshot.isNew;

    return document;
};

const copyDocument = (document: DocumentInternals, context: CopyContext): unknown => {
    // Subdocuments are never cached on their own. If one shows up anyway, keep a plain copy of it.
    if (document.$isSubdocument) {
        const data = document.toObject(RAW_DATA_OPTIONS);
        detachSharedLeaves(data, context);
        return data;
    }
    if (!context.toDocuments) return snapshotDocument(document, context);

    // A document read back from the cache. Only possible if it was stored while shareCachedInstances was on.
    const copy = restoreDocument(snapshotDocument(document, { copies: new WeakMap(), toDocuments: false }), context);
    context.copies.set(document, copy);
    return copy;
};

/**
 * Deep copy of a value going into the cache or coming out of it. Plain data is copied, and values that can't change
 * (like ObjectId) are reused. Going in, documents become snapshots; coming out, snapshots become new documents.
 * Objects of unknown classes are returned unchanged.
 */
const copyValue = <T>(value: T, context: CopyContext): T => {
    if (value === null || typeof value !== 'object') return value;

    const known = context.copies.get(value);
    if (known !== undefined) return known as T;

    // Plain objects and arrays first: cached results are mostly made of them.
    const prototype = getPrototypeOf(value);
    if (prototype === objectPrototype || prototype === null) return copyPlainObject(value as Record<string, unknown>, prototype, context) as T;

    if (isArray(value)) {
        const copy: unknown[] = [];
        context.copies.set(value, copy);
        for (const item of value) copy.push(copyValue(item, context));
        return copy as T;
    }

    // Snapshots never change once taken, so storing one again can reuse it.
    if (value instanceof DocumentSnapshot) return (context.toDocuments ? restoreDocument(value, context) : value) as T;
    if (isMongooseDocument(value)) return copyDocument(value as unknown as DocumentInternals, context) as T;

    if (isBsonValue(value)) return copyBsonValue(value) as T;
    if (value instanceof DateClass) return new DateClass(value.getTime()) as T;
    if (isArrayBufferView(value)) return copyArrayBufferView(value) as T;
    if (value instanceof RegExpClass) return new RegExpClass(value.source, value.flags) as T;

    if (value instanceof MapClass) {
        const copy = new MapClass();
        context.copies.set(value, copy);
        for (const [key, item] of value) copy.set(key, copyValue(item, context));
        return copy as T;
    }

    if (value instanceof SetClass) {
        const copy = new SetClass();
        context.copies.set(value, copy);
        for (const item of value) copy.add(copyValue(item, context));
        return copy as T;
    }

    if (isPlainObjectPrototype(prototype)) return copyPlainObject(value as Record<string, unknown>, prototype, context) as T;

    return value;
};

/** What snapshotCachedValue() returns while copying is on, so that every read knows it has to restore the value. */
class CachedValueSnapshot {
    constructor(readonly value: unknown) {}
}

/** True when `shareCachedInstances` is on, so cached reads return the same object instead of a copy. */
export const shouldShareCachedInstances = (): boolean => getConfig()?.shareCachedInstances === true;

/**
 * Prepares a value for the in-memory cache, or for the callers waiting on the same cache miss: a deep copy in which
 * every document is replaced by a snapshot of it, wrapped so that restoreCachedValue() knows to rebuild it. Returns
 * the value itself when shareCachedInstances is on.
 */
export const snapshotCachedValue = (value: unknown): unknown => (shouldShareCachedInstances() ? value : new CachedValueSnapshot(copyValue(value, { copies: new WeakMap(), toDocuments: false })));

/**
 * Gives one reader its own copy of a value prepared by snapshotCachedValue(): the data is copied and every snapshot
 * becomes a new document. A value stored while shareCachedInstances was on is returned as it is, unless the option
 * has been turned off since (and a snapshot is restored even if it has been turned on since).
 */
export const restoreCachedValue = <T>(stored: unknown): T => {
    if (stored instanceof CachedValueSnapshot) return copyValue(stored.value, { copies: new WeakMap(), toDocuments: true }) as T;
    return (shouldShareCachedInstances() ? stored : copyValue(stored, { copies: new WeakMap(), toDocuments: true })) as T;
};
