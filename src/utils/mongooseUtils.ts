import { Model, Document, Mongoose } from 'mongoose';
import Container from 'typedi';
import { GlobalDiContainerRegistryNames } from '../types/types';

export const isResultWithId = (value: unknown): boolean => {
    return value && typeof value === 'object' && value['_id'];
};

export const isArrayOfObjectsWithIds = (value: unknown): boolean => {
    if (Array.isArray(value)) {
        return value[0] && typeof value[0] === 'object' && value[0]['_id'];
    }
    return false;
};

export const isResultWithIds = (result: unknown): boolean => isArrayOfObjectsWithIds(result) || isResultWithId(result);

/** Shape-based rather than `instanceof`, so documents created by another copy of mongoose are recognized as well. */
export const isMongooseDocument = (value: unknown): value is Document => Boolean(value) && typeof value === 'object' && (value as { $__?: unknown }).$__ != null && typeof (value as { toObject?: unknown }).toObject === 'function';

//@ts-expect-error from mongoose document constructor we can get modelName
export const getMongooseModelNameFromDocument = <T>(record: Document<T>): string => record.constructor.modelName;

export const getMongooseModelFromDocument = <T>(record: Document): Model<T> => getMongooseInstance()?.models[getMongooseModelNameFromDocument(record)];

export const getMongooseModelByName = <T>(mongooseModelName: string): Model<T> => getMongooseInstance()?.models[mongooseModelName];

export const getMongooseInstance = (): Mongoose => (Container.has(GlobalDiContainerRegistryNames.MONGOOSE_GLOBAL_ACCESS) ? Container.get<Mongoose>(GlobalDiContainerRegistryNames.MONGOOSE_GLOBAL_ACCESS) : null);

type PopulatedPathRegistrar = { populated?: (path: string, val?: unknown, options?: unknown) => unknown };

/**
 * Registers a stitched populate in Mongoose's `$__.populated` bookkeeping so a
 * cache-hydrated doc depopulates/repopulates like a freshly-populated one.
 *
 * @param ids the original reference id(s) that lived at `path` before stitching
 */
export const markPathPopulated = <T>(doc: Document<T>, path: string, ids: unknown): void => {
    const target = doc as PopulatedPathRegistrar;
    if (typeof target?.populated !== 'function' || ids == null) return;

    // Setting the documents on the path usually registers it already, with options that name the populated model,
    // which push() needs. Keep them. Without any options, save() throws after a populated array is changed
    // (mongoose reads options.match).
    const registered = target.populated(path, true) as { options?: unknown } | undefined;
    target.populated(path, ids, registered?.options ?? {});
};

type PopulateOptions = Record<string | symbol, unknown>;

/** A populated path to restore on a new document: the path, the id(s) it held before populate, and mongoose's populate options for it. */
export type PopulatedPath = { path: string; value: unknown; options?: PopulateOptions };

/** The constructor of a model or a discriminator, called the way mongoose calls it for query results. */
export type DocumentConstructor = new (obj: undefined, fields: unknown, options: { skipId: boolean; isNew: boolean; willInit: boolean; defaults?: boolean }) => Document;

/**
 * What createDocument() needs besides the data: the fields the query selected, the populated paths, and `defaults:
 * false` when the query was run with that option.
 */
export type DocumentShape = { selected?: unknown; populated?: PopulatedPath[]; defaults?: boolean };

type DocumentWithPopulated = Document & { populated(path: string, value: unknown, options?: PopulateOptions): unknown };
type DocumentWithPopulatedMark = { _id?: unknown; $__: { wasPopulated?: unknown } };

/**
 * Marks a document as loaded by populate(), the way populate() marks the documents it loads. save() and
 * toObject({ depopulate: true }) use the mark to write the document's id in place of the document. `mark` is the mark
 * the document had before, if it is a copy.
 */
export const markAsPopulatedDocument = (document: object, mark?: unknown): void => {
    const populatedDocument = document as DocumentWithPopulatedMark;
    populatedDocument.$__.wasPopulated = mark ?? { value: populatedDocument._id };
};

/**
 * Builds a document from plain stored data the way mongoose builds one from a query result: the constructor call of
 * mongoose's queryHelpers.createModel, then init(). Nothing is marked as modified, and fields the query didn't select
 * get no default values, so a later save() can't write defaults over data the query never loaded.
 *
 * Model.hydrate(data, projection) does the same, but first applies the projection to the data again, and that breaks
 * data MongoDB has already projected: an inclusive projection that doesn't list `_id` removes `_id`, and positional
 * (`items.$`) or `$elemMatch` projections remove the fields of the array items. Without a projection, hydrate() gives
 * the unselected fields their defaults. Checked on mongoose 9.2.0 and 9.11.4.
 *
 * Populated paths are registered before init(), as populate() leaves a document, so init() keeps their values as they
 * are: plain objects for a lean populate, documents otherwise, also on paths without a `ref` in the schema. Callers
 * mark those documents with markAsPopulatedDocument() first: init() marks single documents itself, but not the ones
 * in arrays.
 */
export const createDocument = (DocumentClass: DocumentConstructor, data: Record<string, unknown>, { selected, populated = [], defaults }: DocumentShape = {}): Document => {
    // A query run with `defaults: false` builds its documents without defaults (mongoose's createModel passes the option
    // on), so a document rebuilt from its result must skip them too.
    const constructorOptions = defaults === false ? { skipId: true, isNew: false, willInit: true, defaults } : { skipId: true, isNew: false, willInit: true };
    const document = new DocumentClass(undefined, selected, constructorOptions) as DocumentWithPopulated;
    // Without options, save() throws after a populated array is changed (mongoose reads options.match).
    for (const { path, value, options } of populated) document.populated(path, value, options ?? {});
    document.init(data);

    return document;
};
