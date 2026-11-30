import mongoose, { Document, Schema, Types } from 'mongoose';
import Container from 'typedi';
import { GlobalDiContainerRegistryNames } from '../../src/types/types';
import { restoreCachedValue, snapshotCachedValue } from '../../src/utils/cloneUtils';
import { getConfig } from '../../src/utils/commonUtils';
import { isMongooseDocument } from '../../src/utils/mongooseUtils';
import { setupTestDB } from '../testUtils';

const { Binary, Decimal128, UUID } = mongoose.mongo.BSON;

/** What a reader gets for a value that went through the in-memory cache: stored, then read back. */
const throughCache = <T>(value: T): T => restoreCachedValue<T>(snapshotCachedValue(value));

/** Whether a mongoose document can be reached from `value` through own properties. */
const reachesDocument = (value: unknown, seen = new Set<unknown>()): boolean => {
    if (value === null || typeof value !== 'object' || seen.has(value)) return false;
    seen.add(value);
    return isMongooseDocument(value) || Object.values(value).some(item => reachesDocument(item, seen));
};

const CloneUserModel = mongoose.models.CloneUtilsUser || mongoose.model('CloneUtilsUser', new Schema({ name: String }));

const CloneDocSchema = new Schema({
    title: String,
    score: { type: Number, default: 0 },
    secret: { type: String, required: true, select: false },
    tags: [String],
    meta: Schema.Types.Mixed,
    when: Date,
    prefs: { type: Map, of: Schema.Types.Mixed },
    owner: { type: Schema.Types.ObjectId, ref: 'CloneUtilsUser' },
    followers: [{ type: Schema.Types.ObjectId, ref: 'CloneUtilsUser' }],
    members: [new Schema({ user: { type: Schema.Types.ObjectId, ref: 'CloneUtilsUser' }, role: String })],
});
CloneDocSchema.virtual('ownerDoc', { ref: 'CloneUtilsUser', localField: 'owner', foreignField: '_id', justOne: true });
const CloneDocModel = mongoose.models.CloneUtilsDoc || mongoose.model('CloneUtilsDoc', CloneDocSchema);

const AnimalModel = mongoose.models.CloneUtilsAnimal || mongoose.model('CloneUtilsAnimal', new Schema({ name: String }, { discriminatorKey: 'kind' }));
const DogModel = AnimalModel.discriminators?.CloneUtilsDog || AnimalModel.discriminator('CloneUtilsDog', new Schema({ bark: String }));

/** A document as a query returns it when `secret` is excluded by its schema (select: false). */
const createSourceDocument = () => {
    const owner = CloneUserModel.hydrate({ _id: new Types.ObjectId(), name: 'Owner' });
    const source = CloneDocModel.hydrate(
        {
            _id: new Types.ObjectId(),
            title: 'Title',
            tags: ['a'],
            meta: { nested: { b: 1 } },
            when: new Date(0),
            prefs: { theme: { color: 'red' } },
            owner: owner._id,
            members: [{ _id: new Types.ObjectId(), user: owner._id, role: 'member' }],
        },
        { secret: 0 },
    );

    return { owner, source };
};

/** The same document, with `owner` and `members.user` populated like populate() and cachePopulate() do it. */
const createPopulatedSourceDocument = () => {
    const { owner, source } = createSourceDocument();
    source.init({ ...source.toObject(), owner, members: [{ ...source.members[0].toObject(), user: owner }] });
    source.populated('owner', owner._id);
    source.populated('members.user', [owner._id]);

    return { owner, source };
};

/** A document whose `followers` array is populated, as populate('followers') leaves it. */
const createSourceWithPopulatedArray = () => {
    const followers = [CloneUserModel.hydrate({ _id: new Types.ObjectId(), name: 'First' }), CloneUserModel.hydrate({ _id: new Types.ObjectId(), name: 'Second' })];
    const source = CloneDocModel.hydrate({ _id: new Types.ObjectId(), title: 'Title', followers: followers.map(follower => follower._id) }, { secret: 0 });
    source.init({ ...source.toObject(), followers });
    source.populated(
        'followers',
        followers.map(follower => follower._id),
    );

    return { followers, source };
};

describe('copying plain values through the cache', () => {
    test('returns primitives as they are', () => {
        for (const value of [null, undefined, 1, 'text', true, BigInt(1)]) {
            expect(throughCache(value)).toBe(value);
        }
    });

    test('copies plain objects and arrays deeply', () => {
        const value = { list: [{ a: 1 }], nested: { deep: { b: 2 } } };
        const copy = throughCache(value);

        expect(copy).toEqual(value);
        expect(copy).not.toBe(value);
        expect(copy.list).not.toBe(value.list);
        expect(copy.list[0]).not.toBe(value.list[0]);
        expect(copy.nested.deep).not.toBe(value.nested.deep);
    });

    test('keeps objects without a prototype without one', () => {
        const value = Object.assign(Object.create(null), { a: { b: 1 } });
        const copy = throughCache(value);

        expect(Object.getPrototypeOf(copy)).toBeNull();
        expect(copy.a).toEqual({ b: 1 });
        expect(copy.a).not.toBe(value.a);
    });

    test('copies Dates, RegExps, Maps and Sets', () => {
        const value = { when: new Date(0), pattern: /ab+c/gi, map: new Map([['k', { v: 1 }]]), set: new Set([{ v: 2 }]) };
        const copy = throughCache(value);

        expect(copy.when).toEqual(value.when);
        expect(copy.when).not.toBe(value.when);
        expect(copy.pattern).toEqual(value.pattern);
        expect(copy.pattern).not.toBe(value.pattern);
        expect(copy.map.get('k')).toEqual({ v: 1 });
        expect(copy.map.get('k')).not.toBe(value.map.get('k'));
        expect([...copy.set][0]).toEqual({ v: 2 });
        expect([...copy.set][0]).not.toBe([...value.set][0]);
    });

    test('copies byte containers: Buffer, typed arrays, DataView, Binary and UUID', () => {
        const value = { buffer: Buffer.from('ab'), bytes: new Uint8Array([1, 2]), view: new DataView(new ArrayBuffer(2)), binary: new Binary(Buffer.from('ab')), uuid: new UUID() };
        const uuidBytes = Array.from(value.uuid.buffer);
        const copy = throughCache(value);

        copy.buffer[0] = 0;
        copy.bytes[0] = 0;
        copy.view.setInt8(0, 7);
        copy.binary.buffer[0] = 0;
        copy.uuid.buffer[0] = uuidBytes[0] ^ 0xff;

        expect(value.buffer.toString()).toBe('ab');
        expect(Array.from(value.bytes)).toEqual([1, 2]);
        expect(value.view.getInt8(0)).toBe(0);
        expect(Buffer.from(value.binary.value()).toString()).toBe('ab');
        expect(Array.from(value.uuid.buffer)).toEqual(uuidBytes);
        expect(copy.binary).toBeInstanceOf(Binary);
        expect(copy.uuid).toBeInstanceOf(UUID);
    });

    test('copies a Binary inside a Mixed field of a document', () => {
        const source = CloneDocModel.hydrate({ _id: new Types.ObjectId(), title: 'T', meta: { bin: new Binary(Buffer.from('ab')) } });
        const stored = snapshotCachedValue(source);
        const copy = restoreCachedValue<any>(stored);

        expect(copy.meta.bin).not.toBe(source.meta.bin);
        copy.meta.bin.buffer[0] = 0;
        source.meta.bin.buffer[1] = 0;
        // Neither change reaches the other document or the snapshot in the cache.
        expect(Buffer.from(source.meta.bin.value()).toString()).toBe('a\u0000');
        expect(Buffer.from(restoreCachedValue<any>(stored).meta.bin.value()).toString()).toBe('ab');
    });

    test('keeps a key named __proto__ as a normal key', () => {
        const value = JSON.parse('{"__proto__": {"injected": true}, "a": 1}');
        const copy = throughCache(value);

        expect(Object.getPrototypeOf(copy)).toBe(Object.prototype);
        expect(Object.prototype.hasOwnProperty.call(copy, '__proto__')).toBe(true);
        expect((copy as any).injected).toBeUndefined();
    });

    test('shares immutable BSON values', () => {
        const value = { id: new Types.ObjectId(), amount: Decimal128.fromString('1.5') };
        const copy = throughCache(value);

        expect(copy.id).toBe(value.id);
        expect(copy.amount).toBe(value.amount);
    });

    test('returns instances of unknown classes as they are', () => {
        class Custom {
            public value = 1;
        }
        const instance = new Custom();

        expect(throughCache({ instance }).instance).toBe(instance);
    });

    test('keeps an object referenced twice shared within the copy, and copes with cycles', () => {
        const shared = { a: 1 };
        const value: Record<string, unknown> = { first: shared, second: shared };
        value.self = value;
        const copy = throughCache(value);

        expect(copy.first).toBe(copy.second);
        expect(copy.first).not.toBe(shared);
        expect(copy.self).toBe(copy);
    });
});

describe('copying mongoose documents through the cache', () => {
    test('keeps no document in the cache, only a snapshot that later changes to the source do not reach', () => {
        const { source } = createPopulatedSourceDocument();
        const stored = snapshotCachedValue([source]);

        expect(reachesDocument(stored)).toBe(false);
        source.title = 'Changed later';
        source.meta.nested.b = 2;
        source.owner.name = 'Changed later';

        const copy = restoreCachedValue<any[]>(stored)[0];
        expect(copy.title).toBe('Title');
        expect(copy.meta.nested.b).toBe(1);
        expect(copy.owner.name).toBe('Owner');
    });

    test('builds new documents on every read of the same snapshot', () => {
        const { source } = createPopulatedSourceDocument();
        const stored = snapshotCachedValue(source);
        const first = restoreCachedValue<any>(stored);
        const second = restoreCachedValue<any>(stored);

        expect(first).not.toBe(second);
        expect(first.owner).not.toBe(second.owner);
        expect(first.meta).not.toBe(second.meta);
    });

    test('returns a new instance of the same class, built like a query result', () => {
        const { source } = createSourceDocument();
        const copy = throughCache(source);

        expect(copy).toBeInstanceOf(CloneDocModel);
        expect(copy).not.toBe(source);
        expect(copy.isNew).toBe(false);
        expect(copy.isModified()).toBe(false);
        expect(copy.toObject()).toEqual(source.toObject());
    });

    test('keeps the discriminator class', () => {
        const dog = DogModel.hydrate({ _id: new Types.ObjectId(), name: 'Rex', bark: 'woof', kind: 'CloneUtilsDog' });
        const copy = throughCache(dog);

        expect(copy).toBeInstanceOf(DogModel);
        expect(copy.bark).toBe('woof');
    });

    test('turns a populated document into plain data only once', () => {
        const { owner, source } = createSourceDocument();
        source.init({ ...source.toObject(), owner });
        source.populated('owner', owner._id);
        const toObject = jest.spyOn(owner, 'toObject');

        snapshotCachedValue(source);

        expect(toObject).toHaveBeenCalledTimes(1);
    });

    test('copies populated documents and keeps the populate bookkeeping, nested paths included', () => {
        const { owner, source } = createPopulatedSourceDocument();
        const copy = throughCache(source);

        expect(copy.owner).toBeInstanceOf(Document);
        expect(copy.owner).not.toBe(owner);
        expect(copy.owner.name).toBe('Owner');
        expect(String(copy.populated('owner'))).toBe(String(owner._id));
        expect(copy.members[0].user).toBeInstanceOf(Document);
        expect(copy.members[0].user).not.toBe(owner);

        copy.depopulate('owner');
        copy.depopulate('members.user');
        expect(copy.owner).toBeInstanceOf(Types.ObjectId);
        expect(copy.members[0].user).toBeInstanceOf(Types.ObjectId);
        expect(String(copy.members[0].user)).toBe(String(owner._id));
    });

    test('keeps a populated array convertible back to ids, which save() relies on', () => {
        const { followers, source } = createSourceWithPopulatedArray();
        const copy = throughCache(source);

        expect(copy.followers[0]).toBeInstanceOf(Document);
        expect(copy.followers[0]).not.toBe(followers[0]);
        expect(copy.toObject({ depopulate: true }).followers).toEqual(source.toObject({ depopulate: true }).followers);
        expect(copy.toObject({ depopulate: true }).followers).toEqual(followers.map(follower => follower._id));
    });

    test('keeps lean-populated children as plain objects', () => {
        const { owner, source } = createSourceDocument();
        // What populate({ path: 'owner', options: { lean: true } }) leaves behind.
        source.populated('owner', owner._id, { options: { lean: true } });
        source.init({ ...source.toObject(), owner: { _id: owner._id, name: 'Owner' } });
        const copy = throughCache(source);

        expect(copy.owner).not.toBeInstanceOf(Document);
        expect(copy.owner).toEqual({ _id: owner._id, name: 'Owner' });
        expect(copy.owner).not.toBe(source.owner);
    });

    test('keeps none of the documents that populate() leaves in its options', () => {
        const { owner, source } = createSourceDocument();
        source.ownerDoc = owner;
        // What populate('ownerDoc') leaves behind: the parent documents of the query and the documents it loaded.
        source.populated('ownerDoc', owner._id, { docs: [source], isVirtual: true, options: { path: 'ownerDoc', _docs: { [String(source._id)]: owner }, _childDocs: [owner] } });
        const stored = snapshotCachedValue(source);

        expect(reachesDocument(stored)).toBe(false);
        expect(restoreCachedValue<any>(stored).populated('ownerDoc')).toEqual(owner._id);
    });

    test('copes with a cycle in Mixed data, also when the document has populated paths', () => {
        for (const { source } of [createSourceDocument(), createPopulatedSourceDocument()]) {
            // A post('find') hook could do this: toObject() keeps the cycle as a cycle.
            source.meta.self = source.meta;
            const copy = throughCache(source);

            expect(copy.meta).not.toBe(source.meta);
            expect(copy.meta.self).toBe(copy.meta);
            expect(copy.meta.nested).toEqual({ b: 1 });
        }
    });

    test('keeps fields outside the schema when the schema allows them but its toObject() options leave them out', () => {
        const LooseModel = mongoose.models.CloneUtilsLoose || mongoose.model('CloneUtilsLoose', new Schema({ title: String }, { strict: false, toObject: { schemaFieldsOnly: true } }));
        const source = LooseModel.hydrate({ _id: new Types.ObjectId(), title: 'T', extra: 'kept' });

        expect(throughCache(source).get('extra')).toBe('kept');
    });

    test('copies populated virtuals', () => {
        const { owner, source } = createSourceDocument();
        source.ownerDoc = owner;
        const copy = throughCache(source);

        expect(copy.ownerDoc).toBeInstanceOf(Document);
        expect(copy.ownerDoc).not.toBe(owner);
        expect(copy.ownerDoc.name).toBe('Owner');
    });

    test('shares neither $locals nor the session of the source', () => {
        const { source } = createSourceDocument();
        source.$locals.requestId = 'first-request';
        source.$session({ id: 'first-request-session' } as never);
        const copy = throughCache(source);

        expect(copy.$locals).toEqual({});
        expect(copy.$session()).toBeFalsy();
    });

    test('changing the copy changes neither the data nor the modified state of the source', () => {
        const { owner, source } = createPopulatedSourceDocument();
        const copy = throughCache(source);

        copy.title = 'Changed';
        copy.tags.push('b');
        copy.meta.nested.b = 2;
        copy.when.setTime(1);
        copy.prefs.get('theme').color = 'blue';
        copy.members[0].role = 'admin';
        copy.members.push({ role: 'new' });
        copy.owner.name = 'ChangedOwner';
        copy.members[0].user.name = 'ChangedMember';

        expect(source.toObject({ depopulate: true })).toEqual(createSourceDocumentShape(source, owner));
        expect(owner.name).toBe('Owner');
        expect(source.isModified()).toBe(false);
    });
});

// The data from createSourceDocument(), to check the original is unchanged after the copy was modified.
const createSourceDocumentShape = (source: any, owner: any) => ({
    _id: source._id,
    title: 'Title',
    // not excluded by the projection, so mongoose fills in the defaults
    score: 0,
    followers: [],
    tags: ['a'],
    meta: { nested: { b: 1 } },
    when: new Date(0),
    prefs: new Map([['theme', { color: 'red' }]]),
    owner: owner._id,
    members: [{ _id: source.members[0]._id, user: owner._id, role: 'member' }],
});

describe('saving a document copied through the cache', () => {
    beforeAll(async () => {
        await setupTestDB();
    });

    test('keeps the projection: unselected fields get no defaults and save() writes only the real change', async () => {
        const _id = new Types.ObjectId();
        await CloneDocModel.collection.insertOne({ _id, title: 'Title', score: 5, secret: 'kept', tags: ['a'] });
        const copy = throughCache(await CloneDocModel.findById(_id).select('title'));

        expect(copy.isSelected('score')).toBe(false);
        expect(copy.score).toBeUndefined();
        expect(copy.isModified()).toBe(false);
        copy.title = 'Changed';
        await copy.save();

        expect(await CloneDocModel.collection.findOne({ _id })).toEqual({ _id, title: 'Changed', score: 5, secret: 'kept', tags: ['a'] });
    });

    test('keeps none of the documents a real populate() leaves behind in the cache', async () => {
        const owner = await CloneUserModel.create({ name: 'Owner' });
        await CloneDocModel.collection.insertMany([
            { title: 'A', owner: owner._id, secret: 's' },
            { title: 'B', owner: owner._id, secret: 's' },
        ]);
        const read = await CloneDocModel.find({ owner: owner._id }).sort({ title: 1 }).populate('ownerDoc').populate('owner');

        const stored = snapshotCachedValue(read);

        expect(reachesDocument(stored)).toBe(false);
        const copies = restoreCachedValue<any[]>(stored);
        expect(copies.map(copy => copy.ownerDoc.name)).toEqual(['Owner', 'Owner']);
        expect(copies.map(copy => copy.owner.name)).toEqual(['Owner', 'Owner']);
    });
});

describe('snapshotCachedValue and restoreCachedValue', () => {
    test('copy by default', () => {
        const value = { a: { b: 1 } };

        expect(snapshotCachedValue(value)).not.toBe(value);
        expect(restoreCachedValue(value)).not.toBe(value);
        expect(throughCache(value)).toEqual(value);
    });

    test('return the value itself when shareCachedInstances is on', () => {
        Container.set(GlobalDiContainerRegistryNames.CONFIG_GLOBAL_ACCESS, { ...getConfig(), shareCachedInstances: true });
        const { source } = createSourceDocument();

        expect(snapshotCachedValue(source)).toBe(source);
        expect(restoreCachedValue(source)).toBe(source);
    });

    test('still build documents from a snapshot stored before shareCachedInstances was turned on', () => {
        expect(getConfig().shareCachedInstances).toBe(false);
        const { source } = createSourceDocument();
        const stored = snapshotCachedValue(source);
        expect(stored).not.toBe(source);
        Container.set(GlobalDiContainerRegistryNames.CONFIG_GLOBAL_ACCESS, { ...getConfig(), shareCachedInstances: true });

        const copy = restoreCachedValue<any>(stored);
        expect(copy).not.toBe(source);
        expect(copy).toBeInstanceOf(CloneDocModel);
        expect(copy.title).toBe('Title');
    });

    test('copy a document stored while shareCachedInstances was on once the option is off', () => {
        Container.set(GlobalDiContainerRegistryNames.CONFIG_GLOBAL_ACCESS, { ...getConfig(), shareCachedInstances: true });
        const { source } = createSourceDocument();
        const stored = snapshotCachedValue(source);
        Container.set(GlobalDiContainerRegistryNames.CONFIG_GLOBAL_ACCESS, { ...getConfig(), shareCachedInstances: false });

        const copy = restoreCachedValue<any>(stored);
        expect(copy).not.toBe(source);
        expect(copy).toBeInstanceOf(CloneDocModel);
        expect(copy.title).toBe('Title');
    });
});
