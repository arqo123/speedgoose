<div id="top"></div>

<!-- PROJECT LOGO -->
<br />
<div align="center">
 <img src="speedgoose.png" alt="Logo" width="180" >
 
</div>

## About The Project

[![npm version](https://img.shields.io/npm/v/speedgoose.svg?style=flat-square)](https://www.npmjs.org/package/speedgoose)
[![codecov](https://codecov.io/gh/arqo123/speedgoose/branch/master/graph/badge.svg?token=33R2CJ6I2C)](https://codecov.io/gh/arqo123/speedgoose)
[![Known Vulnerabilities](https://snyk.io//test/github/arqo123/speedgoose/badge.svg?targetFile=package.json)](https://snyk.io//test/github/arqo123/speedgoose?targetFile=package.json)
![NPM download/month](https://img.shields.io/npm/dm/speedgoose.svg)

This project is a next-level mongoose caching library that is fully written in typescript.
It's caching on two levels. Shared - with Redis. And local inside memory. Supports all mongoose operations like find,findOne, count, aggregate... and others. Also supports lean queries. Why it is different?

-   It caches results in Redis or purely in memory. Every cached read returns its own copy, just like a database read, so changing a result in your code never affects what other reads get. If you never modify cached results, you can turn the copying off for the in-memory strategy with `shareCachedInstances`.
-   It has an auto-clearing ability based on mongoose events. So if the query was cached for some records, and in the meantime, those records change, all cached-related results will be cleared.
-   Cached results come back as Mongoose documents, populated documents included.
-   Supports custom eventing. For example, if you want to remove given results from cache, but removal logic is not based on removing documents from DB but rather field based (like deleted: true), then you can apply a `wasRecordDeleted` callback as an option for the plugin.
-   Supports multitenancy by clearing cached results only for a related tenant.
-   It has a `cachePopulate` method that solves the N+1 problem with Mongoose population.
<p align="right">(<a href="#top">back to top</a>)</p>

## Compatibility

| Speedgoose | Mongoose | Node.js |
|------------|----------|---------|
| 2.x (latest) | 9.x   | >= 20.19 |
| 2.x        | 8.x      | >= 16    |
| 1.x        | 7.x      | >= 14    |

## Performance

Speedgoose delivers **massive speedups** on cached reads. Benchmarks below were run against an in-memory MongoDB (mongodb-memory-server) with 500 users and 1,000 posts with relations, using the IN_MEMORY cache strategy.

| Operation | Uncached | Cached | Speedup |
|-----------|----------|--------|---------|
| `findOne` | ~0.8 ms  | ~0.11 ms | **~7x** |
| `find` (20 results) | ~0.83 ms | ~0.19 ms | **~4x** |
| `aggregate` ($group, 500 rows) | ~3.8 ms | ~0.43 ms | **~9x** |
| `populate` (10 docs) | ~2.9 ms | ~0.76 ms | **~4x** |

> A cached read returns a fresh copy of the result, and most of the cached time above is Mongoose building those documents. The benchmark runs inside Jest, which makes this part slower than in a normal Node process. `.lean()` queries are the fastest because they only copy plain objects. If your code never modifies cached results, `shareCachedInstances: true` skips the copying (in-memory strategy only). Results may vary depending on hardware, dataset size, and query complexity. With Redis or DragonflyDB as the shared cache, latencies will be slightly higher than in-memory but still significantly faster than hitting MongoDB directly.

Run the benchmarks yourself:

```console
yarn benchmark
```

<!-- GETTING STARTED -->

## Getting Started

This is an example of how you may give instructions on setting up your project locally.
To get a local copy up and running follow these simple example steps.

### Installation

```console
$ npm install speedgoose
# or
$ yarn add speedgoose
```

> **⚠️ Mongoose compatibility:** Speedgoose v2.3.0+ requires **mongoose 9.x**. If your project uses mongoose 8.x, pin speedgoose to `2.2.x`. See the [Compatibility](#compatibility) table above.

1. Simple wrap your mongoose with the library (required)

```ts
import { applySpeedGooseCacheLayer } from 'speedgoose';
import mongoose from 'mongoose';

applySpeedGooseCacheLayer(mongoose, {
    redisUri: process.env.REDIS_URI,
});
```

> 💡 **Pro tip:** For best performance, consider using [DragonflyDB](https://dragonflydb.io/) as a drop-in Redis replacement. It's fully compatible with speedgoose and offers significantly better performance.

**Using a pre-built ioredis client:**

If you already have a configured ioredis client (e.g., with TLS, Sentinel, or cluster settings), you can pass it directly instead of a URI:

```ts
import Redis from 'ioredis';
import { applySpeedGooseCacheLayer } from 'speedgoose';
import mongoose from 'mongoose';

const myRedisClient = new Redis({
    host: 'my-redis.example.com',
    port: 6380,
    tls: { rejectUnauthorized: false },
});

applySpeedGooseCacheLayer(mongoose, {
    redisClient: myRedisClient,
});
```

> When `redisClient` is provided, `redisUri` and `redisOptions` are ignored. Speedgoose uses your client for everything and doesn't open a second connection. It still publishes record changes so that instances running an older Speedgoose version stay in sync during a rolling deploy.

2. To enable auto-clearing for a given schema, just add the plugin to it (required)

```ts
import { SpeedGooseCacheAutoCleaner } from 'speedgoose';

Schema.plugin(SpeedGooseCacheAutoCleaner);
//additionally you can pass options for example callback for setting the record as deleted
Schema.plugin(SpeedGooseCacheAutoCleaner, { wasRecordDeletedCallback });
```

<!-- USAGE EXAMPLES -->

## Usage

1. With find, count, etc...

```ts
// with findOne
const result  = await model<SomeModelType>.findOne({}).cacheQuery()
```

```ts
// with count
const result  = await model<SomeModelType>.count({age: {$gt : 25}}).cacheQuery()
```

```ts
// with sorting query
const result  = await model<SomeModelType>.find({}).sort({fieldA : 1}).cacheQuery()
```

```ts
// with lean query
const result  = await model<SomeModelType>.find({}).lean().cacheQuery()
```

2. With aggregation

```ts
const result = await model.aggregate<AggregationResultType>([]).cachePipeline()
```

3. Checking if key was set under the key. 

```ts
const isQueryCached = await model<SomeModelType>.find({}).sort({fieldA : 1}).isCached()
const isPipelineCached = await model.aggregate<AggregationResultType>([]).isCached()
```

4. With cache-based population

```ts
const result = await model.find<ResultType>({}).cachePopulate('user')
```

5. Every cached read returns its own copy

Results of `cacheQuery()`, `cachePipeline()` and `cachePopulate()` behave like results read straight from the database. If you change one and don't call `save()`, other reads still see the stored data. If you do call `save()`, only your own changes are written.

```ts
const user = await User.findById(id).cacheQuery();
user.name = 'Not saved';

const again = await User.findById(id).cacheQuery(); // served from the cache
again.name; // the stored name, not 'Not saved'
```

If your code never modifies cached results, you can set `shareCachedInstances: true` to skip the copying. Every caller then gets the same object, so a change made by one caller shows up in all later reads.

With Redis, `shareCachedInstances` only affects callers that wait for the same query on a cache miss: they then all get the object the first caller got. Every cache hit of a non-lean query still builds new Mongoose documents from the cached JSON, and nothing turns that off. (Earlier versions kept the documents built on the first hit and handed them out again.) Building them adds roughly 5 to 10 µs per document to every hit, on top of the Redis round trip; for a `find()` of 20 documents that's about 0.2 ms (measured in plain Node, outside Jest). On a hot path that only reads the data, use `.lean()`, which skips building documents.

> Notes:
> - A copy doesn't carry over `$locals` or the session of the request that filled the cache.
> - Every cached read builds its documents with `init()`, so document `init` hooks run on every cached read. They run on data that has already been through them once, so a hook that changes the data (one that decrypts a field, for example) has to give the same result when it runs on its own output. With the in-memory strategy, `shareCachedInstances: true` avoids this.
> - With Redis, populated virtuals aren't stored in the cache, so they are missing on a cache hit.

<p align="right">(<a href="#top">back to top</a>)</p>

<!-- Multitenancy -->

## :briefcase: Multitenancy

For enabling multitenancy, you have to pass multitenantKey into wrapper config, so it will look like

```ts
applySpeedGooseCacheLayer(mongoose, {
    redisUri: process.env.REDIS_URI,
    multitenancyConfig: {
        multitenantKey: 'tenantId',
    },
});
```

SpeedGooseCacheAutoCleaner plugin clears the cache for a given model each time when new record appears, or some record was deleted. In multitenancy, we won't clear the cache for all of the clients - as the change appears only for one tenant.
SpeedGoose will handle it for You! But to make it work, you have to follow the rules:

1. Tenant key must be in the root of mongo documents
2. You have to somehow pass tenant value while running `cacheQuery()` or `cachePipeline()`.

-   In the case of `cacheQuery()` you can simply include tenant filtering condition in the root of query, so tenantValue will be automatically set from there
    example:

```ts
const result = await model<SomeModelType>.find({
   someCondition : {$gt: 123},
   tenantId: "someTenantUniqueValue",
   ... //rest of the query
}).cacheQuery()
```

-   In other cases for `cacheQuery()` and `cachePipeline()` you have to pass tenantValue manually by passing params

```ts
/// with cachePipeline()
const result = await model.aggregate<AggregationResultType>([]).cachePipeline({ multitenantValue: 'someTenantUniqueValue' });
```

```ts
/// with cacheQuery()
const result = await model<SomeModelType>.find({}).cacheQuery({multitenantValue : 'someTenantUniqueValue'})
```

<!-- Debugging -->

## :electric_plug: Auto-cleaner Plugin

This plugin works on mongoose Document and Query/Model operations events. In the case of Document events, we already know which of the document was changed - as it was the parent of the event. But records affected by Query/Model events are predicted according to query conditions and options. Currently supported Mongoose events:

1. Deleting operations -> `findByIdAndRemove, findByIdAndDelete, findOneAndDelete, findOneAndRemove, deleteOne, deleteMany, remove`
2. Saving operations -> `updateOne, findOneAndUpdate, findByIdAndUpdate, updateMany, save, insertMany`

If anything is missing and it's worth implementing - let me know!

<!-- Debugging -->

## :bug: Debugging

For enabling debug mode, you have to pass multitenantKey into wrapper config, so it will look like

```ts
applySpeedGooseCacheLayer(mongoose, {
  redisUri: process.env.REDIS_URI,
  debugConfig?: {
        enabled?: true,
        /** Optional: An array of mongoose models to debug, if not set then the debugger will log operations for all of the models */
        debugModels?: ['yourModelName'],
        /** Optional: An array of operations to debug, if not set then the debugger will log all operations */
        debugOperations?: SpeedGooseDebuggerOperations[],
    }
})
```

 <!-- Options -->

## :wrench: Configuration and method options

#### applySpeedGooseCacheLayer(mongoose, speedgooseConfig)

```ts
    /** Connection string for Redis containing URL, credentials, and port. It's required to make cache sync working */
    redisUri?: string;
    /** Connection options for Redis. */
    redisOptions?: RedisOptions;
    /** Pre-built ioredis client. When provided, redisUri and redisOptions are ignored. */
    redisClient?: Redis;
    /** Config for multitenancy. */
    multitenancyConfig?: {
        /** If set, then the cache will work for multitenancy. It has to be a multitenancy field indicator, that is set at the root of every MongoDB record. */
        multitenantKey: string;
    },
    /** You can pass the default TTL value for all operations, which will not have it passed as a parameter. Value is in seconds. By default is 60 seconds */
    defaultTtl?: number;
    /** If true then will perform TTL refreshing on every read. By default is disabled */
    refreshTtlOnRead?: boolean;
    /** Config for debugging mode supported with debug-js */
    debugConfig?: {
        /** When set to true, it will log all operations or operations only for enabled namespaces*/
        enabled?: boolean,
        /** An array of mongoose models to debug, if not set then the debugger will log operations for all of the models */
        debugModels?: string[],
        /** An array of operations to debug, if not set then the debugger will log all operations */
        debugOperations?: SpeedGooseDebuggerOperations[],
    },
    /** Cache strategy for shared results, by default it is SharedCacheStrategies.REDIS
     * Available strategies: SharedCacheStrategies.REDIS and SharedCacheStrategies.IN_MEMORY */
    sharedCacheStrategy?: SharedCacheStrategies,
    /** Indicates if caching is enabled or disabled, by default is enabled */
    enabled?: boolean,
    /** If true, clears model-level cache also on update events. Useful for aggregates that don't include record _id (e.g. $group with _id: null). Default: false */
    clearModelCacheOnUpdate?: boolean,
    /** Set to true to skip copying: every cached read then returns the same object. Faster, but only safe if your code never modifies cached results. In-memory strategy only: with Redis, every cache hit of a non-lean query builds new documents from the cached JSON whatever this option says (it only affects callers that wait for the same query on a cache miss). Default: false */
    shareCachedInstances?: boolean
    }
```

#### `cacheQuery(operationParams)` and `cachePipeline(operationParams)`

```ts
{
    /** It tells to speedgoose for how long a given query should exist in the cache. Value is in seconds. By default is 60 seconds. Set 0 to make it disabled. */
    TTL?: number;
    /** Useful only when using multitenancy. Could be set to distinguish cache keys between tenants.*/
    multitenantValue?: string;
    /** Your custom caching key.*/
    cacheKey?: string;
    /** It tells to speedgoose to refresh the ttl time when it reads from a cached results.*/
    refreshTtlOnRead?: boolean;
}
```

#### `SpeedGooseCacheAutoCleaner(...)`

```ts
{
    /**
     * Could be set to check if a given record was deleted. Useful when records are removed by setting some deletion indicator like "deleted" : true
     * @param {Document} record mongoose document for which event was triggered
    **/
    wasRecordDeletedCallback?: <T>(record: Document<T>) => boolean
}
```

#### `clearCacheForKeys(cacheKey)`

```ts
/**
 * Can be used for manually clearing the cache for a given cache key
 * @param {string} key cache key
*/
clearCacheForKeys(cacheKey: string) : Promise<void>
```

#### `clearCachedResultsForModel(modelName,tenantId)`

```ts
/**
 * Can be used for manually clearing the cache for given modelName.
 * @param {string} modelName name of registered mongoose model
 * @param {string} multitenantValue [optional] unique value of your tenant
*/
clearCachedResultsForModel(modelName: string, multitenantValue?: string) : Promise<void>
```

If your app relies on aggregate caches that do not include document identifiers (for example `$group: { _id: null }`), you can either:
- enable `clearModelCacheOnUpdate: true` to invalidate model cache automatically on updates,
- or call `clearCachedResultsForModel(modelName, tenantId)` manually in your update flow.
 

<!-- CACHE POPULATE -->

## :recycle: Cache-based Population

Speedgoose introduces a powerful `cachePopulate` method to solve the common N+1 problem in MongoDB population. Instead of making separate database queries for each populated document, `cachePopulate` leverages caching to significantly reduce database load and improve response times.

### How It Works

The `cachePopulate` method intercepts Mongoose `populate` calls and first attempts to retrieve the referenced documents from the cache. If some documents are not found in the cache, it fetches them from the database in a single, efficient query and then caches them for future use. This process is transparent to the developer and requires minimal code changes.

Here's a flowchart illustrating the logic:

```mermaid
graph TD
    A["Query with .cachePopulate()"] --> B{Are populated documents in cache?}
    B -->|Yes| C[Retrieve from cache]
    B -->|No| D[Fetch from database]
    D --> E[Cache new documents]
    E --> C
    C --> F[Return populated results]
```

### Usage Examples

Using `cachePopulate` is as simple as replacing `.populate()` with `.cachePopulate()` in your queries.

**Basic Population:**

```typescript
// From
const result = await MyModel.find({}).populate('user');

// To
const result = await MyModel.find({}).cachePopulate('user');

// or 
const result = await MyModel.find({}).cachePopulate({ path: 'user' });
```

**Multiple Populations:**

You can cache multiple population paths in two ways:

```typescript
// 1) Pass a space-delimited string
const result = await MyModel.find({}).cachePopulate("user comments");

// 2) Pass an array of configuration objects
// The second approach is the best when you need to specify different options (such as field selection or deep population) for each path.
// You can read about it down below.
const result = await MyModel.find({}).cachePopulate([
    { path: 'user' },
    { path: 'comments' }
]);
```

**Selecting Specific Fields:**

Just like with Mongoose's `populate`, you can use the `select` option to specify which fields of the populated document to return.

```typescript
const result = await MyModel.find({}).cachePopulate({
    path: 'user',
    select: 'name email' // or { name: 1, email: 1 }
});
```

**Custom TTL:**

You can set a custom Time-To-Live (TTL) for the cached populated documents.

```typescript
const result = await MyModel.find({}).cachePopulate({
    path: 'user',
    ttl: 300 // 5 minutes
});
```

**TTL Inheritance:**

The `ttlInheritance` option controls how the TTL is applied when a global TTL is also configured.

*   `'fallback'` (default): The `ttl` from `cachePopulate` is used only if no global TTL is set.
*   `'override'`: The `ttl` from `cachePopulate` always takes precedence over the global TTL.

```typescript
const result = await MyModel.find({}).cachePopulate({
    path: 'user',
    ttl: 300,
    ttlInheritance: TtlInheritance.OVERRIDE
});
```

### Supported Options

The `cachePopulate` method could accept arguments in a different form:
1) Space-delimited string. For example `.cachePopulate('field1 field2')`.
2) `SpeedGoosePopulateOptions`.
3) An array of `SpeedGoosePopulateOptions`.

The `SpeedGoosePopulateOptions` object has these properties:

| Option          | Type                         | Description                                                                                                                            |
| --------------- |------------------------------| -------------------------------------------------------------------------------------------------------------------------------------- |
| `path`          | `string`                     | The field to populate.                                                                                                                 |
| `select`        | `string` or `object`         | Specifies which document fields to include or exclude.                                                                                 |
| `ttl`           | `number`                     | The Time-To-Live for the cached populated documents, in seconds.                                                                       |
| `ttlInheritance`| `'override'` or `'fallback'` | Controls how the `ttl` option interacts with a globally configured TTL. Defaults to `'fallback'`.                                      |
| `invalidationScope`| `'parents'` or `'full'`         |  Controls the scope of cache invalidation when a child document changes.                                      |

### Parent Cache Invalidation

A key feature of `cachePopulate` is its intelligent cache invalidation. When a populated document is updated or deleted, Speedgoose automatically invalidates the cache for any parent documents that reference it. This ensures that your application always serves fresh data.

For example, if a `User` document is updated, any `Article` documents that have that user populated will have their `cachePopulate` cache cleared for the `user` field. This is handled automatically by the `SpeedGooseCacheAutoCleaner` plugin.

<!-- ROADMAP -->

## :dart: Roadmap

-   [ ] Separated documentation
-   [x] Add more examples
-   [x] Deep hydration for nested documents 
-   [x] Cache-based population
-   [x] Manual cache clearing for custom keys
-   [x] Refreshing TTL on read
-   [x] Support for clustered servers 
-   [x] Flowchart of logic
-   [x] Tests
    -   [x] commonUtils
    -   [x] debuggerUtils
    -   [x] mongooseUtils
    -   [x] queryUtils
    -   [x] cacheClientUtils
    -   [x] cacheKeyUtils
    -   [x] hydrationUtils
    -   [x] redisUtils
    -   [x] extendAggregate
    -   [x] extendQuery
    -   [x] mongooseModelEvents
    -   [x] wrapper
    -   [x] inMemory caching strategy
    -   [x] Redis caching strategy
    -   [x] Integration / real-world app tests
    -   [x] Performance benchmarks
-   [x] Multitenancy (tenant field indicator) support
-   [x] Debugging mode
-   [x] Support for more cache storage
    -   [x] In memory
    -   [x] Redis

See the [open issues](https://github.com/arqo123/speedgoose/issues) for a full list of proposed features (and known issues).


<p align="right">(<a href="#top">back to top</a>)</p>

<!-- CONTRIBUTING -->

## :ticket: Contributing

Want to contribute? Great! Open a new issue or pull request with the solution for a given bug/feature. Any ideas for extending this library are more than welcome.

<p align="right">(<a href="#top">back to top</a>)</p>

<!-- Known bugs -->

## :warning: Known bugs

-   Let me know if there are any, I will resolve them fast as SpeedGoose is!
<p align="right">(<a href="#top">back to top</a>)</p>

<!-- LICENSE -->

## :heart: License

Distributed under the MIT License. See `LICENSE.txt` for more information.

<p align="right">(<a href="#top">back to top</a>)</p>
