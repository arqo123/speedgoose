import Container from 'typedi';
import { GlobalDiContainerRegistryNames } from '../../src/types/types';
import { getMongooseInstance, getMongooseModelFromDocument, getMongooseModelNameFromDocument, isArrayOfObjectsWithIds, isResultWithId, isResultWithIds, getMongooseModelByName } from '../../src/utils/mongooseUtils';
import { getMongooseTestModel } from '../testUtils';

describe(`isResultWithId`, () => {
    test(`should be truthy if result is object with key _id`, () => {
        expect(isResultWithId({ _id: 1, fieldA: 'abc', fieldB: 'abcd' })).toBeTruthy();
    });

    test(`should be falsy if result is object without key _id`, () => {
        expect(isResultWithId({ fieldA: 'abc', fieldB: 'abcd' })).toBeFalsy();
    });

    test(`should be falsy if result is not a object`, () => {
        expect(isResultWithId('string')).toBeFalsy();
        expect(isResultWithId(123)).toBeFalsy();
        expect(isResultWithId([])).toBeFalsy();
        expect(isResultWithIds(['123', '_id'])).toBeFalsy();
        expect(isResultWithId(true)).toBeFalsy();
        expect(isResultWithId(false)).toBeFalsy();
        expect(isResultWithId(new Map())).toBeFalsy();
        expect(isResultWithId(new Set())).toBeFalsy();
    });
});

describe(`isArrayOfObjectsWithIds`, () => {
    test(`should be truthy if first element in is object with key _id`, () => {
        expect(isArrayOfObjectsWithIds([{ _id: 1, fieldA: 'abc', fieldB: 'abcd' }])).toBeTruthy();
    });

    test(`should be falsy if first element in is object without key _id`, () => {
        expect(isArrayOfObjectsWithIds([{ fieldA: 'abc', fieldB: 'abcd' }])).toBeFalsy();
    });

    test(`should be falsy if result is not a object`, () => {
        expect(isArrayOfObjectsWithIds('string')).toBeFalsy();
        expect(isArrayOfObjectsWithIds(123)).toBeFalsy();
        expect(isArrayOfObjectsWithIds([])).toBeFalsy();
        expect(isResultWithIds(['123', '_id'])).toBeFalsy();
        expect(isArrayOfObjectsWithIds(true)).toBeFalsy();
        expect(isArrayOfObjectsWithIds(false)).toBeFalsy();
        expect(isArrayOfObjectsWithIds(new Map())).toBeFalsy();
        expect(isArrayOfObjectsWithIds(new Set())).toBeFalsy();
    });
});

describe(`isResultWithIds`, () => {
    test(`should be truthy if first element in is object with key _id or array of objects with _id key`, () => {
        expect(isResultWithIds([{ _id: 1, fieldA: 'abc', fieldB: 'abcd' }])).toBeTruthy();
        expect(isResultWithIds({ _id: 1, fieldA: 'abc', fieldB: 'abcd' })).toBeTruthy();
    });

    test(`should be falsy if first element in is object without key _id or array of objects without _id key`, () => {
        expect(isResultWithIds([{ fieldA: 'abc', fieldB: 'abcd' }])).toBeFalsy();
        expect(isResultWithIds({ fieldA: 'abc', fieldB: 'abcd' })).toBeFalsy();
    });

    test(`should be falsy if result is not a object`, () => {
        expect(isResultWithIds('string')).toBeFalsy();
        expect(isResultWithIds(123)).toBeFalsy();
        expect(isResultWithIds([])).toBeFalsy();
        expect(isResultWithIds(['123', '_id'])).toBeFalsy();
        expect(isResultWithIds(true)).toBeFalsy();
        expect(isResultWithIds(false)).toBeFalsy();
        expect(isResultWithIds(new Map())).toBeFalsy();
        expect(isResultWithIds(new Set())).toBeFalsy();
    });
});

describe(`getMongooseModelNameFromDocument`, () => {
    test(`should return proper model name from mongoose document`, () => {
        const TestModel = getMongooseTestModel();
        const testDocument = new TestModel({});

        expect(getMongooseModelNameFromDocument(testDocument)).toEqual('testModel');
    });

    test(`returned model name should be registered in mongoose instance`, () => {
        const TestModel = getMongooseTestModel();
        const testDocument = new TestModel({});

        const modelName = getMongooseModelNameFromDocument(testDocument);
        const mongoose = getMongooseInstance();
        expect(Object.keys(mongoose.models)).toContain(modelName);
    });
});

describe(`getMongooseModelFromDocument`, () => {
    test(`should return proper model from mongoose document`, () => {
        const TestModel = getMongooseTestModel();
        const testDocument = new TestModel({});
        const result = getMongooseModelFromDocument(testDocument);
        expect(result).toBeInstanceOf(Object);
        expect(result.modelName).toEqual('testModel');
    });

    test(`should be falsy if there is no mongoose instance registered in di container`, () => {
        Container.remove(GlobalDiContainerRegistryNames.MONGOOSE_GLOBAL_ACCESS);
        const TestModel = getMongooseTestModel();
        const testDocument = new TestModel({});
        const result = getMongooseModelFromDocument(testDocument);
        expect(result).toBeFalsy();
    });
});

describe(`getMongooseModelByName`, () => {
    test(`should return proper model by its name`, () => {
        const result = getMongooseModelByName('testModel');

        expect(result).toBeInstanceOf(Object);
        expect(result.modelName).toEqual('testModel');
    });

    test(`should be falsy if there is no mongoose instance registered in di container`, () => {
        Container.remove(GlobalDiContainerRegistryNames.MONGOOSE_GLOBAL_ACCESS);
        const result = getMongooseModelByName('testModel');
        expect(result).toBeFalsy();
    });
});

describe(`getMongooseInstance`, () => {
    test(`should return mongoose instance`, () => {
        const mongoose = getMongooseInstance();
        expect(mongoose).toBeInstanceOf(Object);
        expect(Object.keys(mongoose)).toContain('models');
    });
});
