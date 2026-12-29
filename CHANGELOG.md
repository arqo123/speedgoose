## [2.6.1](https://github.com/arqo123/speedgoose/compare/v2.6.0...v2.6.1) (2026-12-29)


### Bug Fixes

* **deps:** bump mongoose to 9.13 and resolve Dependabot alerts ([#189](https://github.com/arqo123/speedgoose/issues/189)) ([8a0fd22](https://github.com/arqo123/speedgoose/commit/8a0fd22e0e39e6032fe8743ff3eaa0ac5842d55a))

# [2.6.0](https://github.com/arqo123/speedgoose/compare/v2.5.13...v2.6.0) (2026-12-02)


### Features

* **cache:** return a separate copy from every cached read ([#188](https://github.com/arqo123/speedgoose/issues/188)) ([3d54d90](https://github.com/arqo123/speedgoose/commit/3d54d90cf6efb922686f8ce1301aaaa312829b60))

## [2.5.13](https://github.com/arqo123/speedgoose/compare/v2.5.12...v2.5.13) (2026-10-24)


### Bug Fixes

* close cache invalidation gaps found in audit ([#184](https://github.com/arqo123/speedgoose/issues/184)) ([70a9bd5](https://github.com/arqo123/speedgoose/commit/70a9bd5067a0f579270107a5653b95b85c81889f))

## [2.5.12](https://github.com/arqo123/speedgoose/compare/v2.5.11...v2.5.12) (2026-10-24)


### Bug Fixes

* keep invalidation sets bounded for never-hit, cross-tenant queries ([#182](https://github.com/arqo123/speedgoose/issues/182)) ([56fcfab](https://github.com/arqo123/speedgoose/commit/56fcfab483392a6582da5d0b92ac44ad17eb188d))

## [2.5.11](https://github.com/arqo123/speedgoose/compare/v2.5.10...v2.5.11) (2026-07-19)


### Bug Fixes

* stitch array refs nested in a sub-document array (members.children) ([#181](https://github.com/arqo123/speedgoose/issues/181)) ([1594360](https://github.com/arqo123/speedgoose/commit/1594360b1f4d43d64058641a7fb42aebbc33f9eb)), closes [#180](https://github.com/arqo123/speedgoose/issues/180)

## [2.5.10](https://github.com/arqo123/speedgoose/compare/v2.5.9...v2.5.10) (2026-07-18)


### Bug Fixes

* keep populate positions aligned when a cached ref is unresolvable ([#179](https://github.com/arqo123/speedgoose/issues/179)) ([5e5dcef](https://github.com/arqo123/speedgoose/commit/5e5dcef6d108df25b5a426829561b4d8785516bf))

## [2.5.9](https://github.com/arqo123/speedgoose/compare/v2.5.8...v2.5.9) (2026-06-30)


### Bug Fixes

* register stitched populates in Mongoose bookkeeping ([#178](https://github.com/arqo123/speedgoose/issues/178)) ([5da8396](https://github.com/arqo123/speedgoose/commit/5da8396f2d671ce4ffb3e57a7ec6672402c1d138))

## [2.5.8](https://github.com/arqo123/speedgoose/compare/v2.5.7...v2.5.8) (2026-03-28)


### Bug Fixes

* batch critical bug fixes from codebase audit ([#176](https://github.com/arqo123/speedgoose/issues/176)) ([a5309db](https://github.com/arqo123/speedgoose/commit/a5309dbee63a8f7b2b6dc19bb70522e14e98d21a))

## [2.5.7](https://github.com/arqo123/speedgoose/compare/v2.5.6...v2.5.7) (2026-03-28)


### Bug Fixes

* extract _id from Mongoose documents in cache key to prevent OOM ([#175](https://github.com/arqo123/speedgoose/issues/175)) ([bc45319](https://github.com/arqo123/speedgoose/commit/bc45319f970ea87a37955a55c94b6db02b2f914c)), closes [#174](https://github.com/arqo123/speedgoose/issues/174)

## [2.5.6](https://github.com/arqo123/speedgoose/compare/v2.5.5...v2.5.6) (2026-03-23)


### Bug Fixes

* replace O(N) Redis SCAN with SET-tracked document cache invalidation ([#173](https://github.com/arqo123/speedgoose/issues/173)) ([edf602e](https://github.com/arqo123/speedgoose/commit/edf602e456ac015d7aaa64c79252b3bd563cfd88)), closes [#172](https://github.com/arqo123/speedgoose/issues/172)

## [2.5.5](https://github.com/arqo123/speedgoose/compare/v2.5.4...v2.5.5) (2026-03-19)


### Bug Fixes

* include populate select in hydration cache key to prevent data collision ([#171](https://github.com/arqo123/speedgoose/issues/171)) ([00eb28a](https://github.com/arqo123/speedgoose/commit/00eb28afb749c21989ab84593c784609b7a1db04)), closes [#170](https://github.com/arqo123/speedgoose/issues/170)

## [2.5.4](https://github.com/arqo123/speedgoose/compare/v2.5.3...v2.5.4) (2026-03-16)


### Bug Fixes

* add TTL and cardinality limits to invalidation sets to prevent memory leak ([#169](https://github.com/arqo123/speedgoose/issues/169)) ([7af7656](https://github.com/arqo123/speedgoose/commit/7af7656c4b96e12e4d278ba248368423f5bda768)), closes [#168](https://github.com/arqo123/speedgoose/issues/168)

## [2.5.3](https://github.com/arqo123/speedgoose/compare/v2.5.2...v2.5.3) (2026-03-14)


### Bug Fixes

* auto-add populate paths to inclusive projections in cachePopulate ([#167](https://github.com/arqo123/speedgoose/issues/167)) ([4e7956c](https://github.com/arqo123/speedgoose/commit/4e7956c2585ee28e104c5e404d623beae82927bb)), closes [#166](https://github.com/arqo123/speedgoose/issues/166)

## [2.5.2](https://github.com/arqo123/speedgoose/compare/v2.5.1...v2.5.2) (2026-03-01)


### Bug Fixes

* **deps:** update semantic-release and npm plugin to fix security vulnerabilities ([#164](https://github.com/arqo123/speedgoose/issues/164)) ([19d7543](https://github.com/arqo123/speedgoose/commit/19d754363e869a90ef1beade3a707e8c8e9a2744))

## [2.5.1](https://github.com/arqo123/speedgoose/compare/v2.5.0...v2.5.1) (2026-02-26)


### Bug Fixes

* parallel cache clearing, error handler fallback, stable cache keys ([b6e8c5e](https://github.com/arqo123/speedgoose/commit/b6e8c5e4ec25dea64d75928b69d96faa0d41a2ff))
* singleflight pattern to prevent thundering herd on cache miss ([#163](https://github.com/arqo123/speedgoose/issues/163)) ([7f697ab](https://github.com/arqo123/speedgoose/commit/7f697ab23562f230ef4330b323439781bea2e9e8)), closes [#162](https://github.com/arqo123/speedgoose/issues/162)

## [2.5.1](https://github.com/arqo123/speedgoose/compare/v2.5.0...v2.5.1) (2026-02-25)


### Bug Fixes

* parallel cache clearing, error handler fallback, stable cache keys ([b6e8c5e](https://github.com/arqo123/speedgoose/commit/b6e8c5e4ec25dea64d75928b69d96faa0d41a2ff))

# [2.5.0](https://github.com/arqo123/speedgoose/compare/v2.4.1...v2.5.0) (2026-02-25)


### Features

* cache improvements - ttl bypass, stable keys, tenant-aware invalidation, dedup handlers ([#161](https://github.com/arqo123/speedgoose/issues/161)) ([cae0ab3](https://github.com/arqo123/speedgoose/commit/cae0ab3a513e48e9cf05d3b705ec6ea925a475f0))

## [2.4.1](https://github.com/arqo123/speedgoose/compare/v2.4.0...v2.4.1) (2026-02-12)


### Bug Fixes

* handle null/undefined array ObjectId refs in cachePopulate ([#160](https://github.com/arqo123/speedgoose/issues/160)) ([9b2ed4e](https://github.com/arqo123/speedgoose/commit/9b2ed4eeb7a3a7bba1e982d039935d389240214d))

# [2.4.0](https://github.com/arqo123/speedgoose/compare/v2.3.0...v2.4.0) (2026-02-11)


### Features

* support pre-built ioredis client in config ([#159](https://github.com/arqo123/speedgoose/issues/159)) ([249e075](https://github.com/arqo123/speedgoose/commit/249e075dd9795fbd28a126387254dbec81f64cc2)), closes [#147](https://github.com/arqo123/speedgoose/issues/147)

# [2.3.0](https://github.com/arqo123/speedgoose/compare/v2.2.0...v2.3.0) (2026-02-11)


### Features

* mongoose 9 support ([#158](https://github.com/arqo123/speedgoose/issues/158)) ([5a3368c](https://github.com/arqo123/speedgoose/commit/5a3368cc996247e0694f09f2ddacf2d61f6b7636))

# [2.2.0](https://github.com/arqo123/speedgoose/compare/v2.1.10...v2.2.0) (2026-02-11)


### Features

* add support for custom loggers ([#156](https://github.com/arqo123/speedgoose/issues/156)) ([543a350](https://github.com/arqo123/speedgoose/commit/543a35014dc00c83fa051f20ca53aa73e18ffeae)), closes [#70](https://github.com/arqo123/speedgoose/issues/70)

## [2.1.10](https://github.com/arqo123/speedgoose/compare/v2.1.9...v2.1.10) (2026-01-25)


### Bug Fixes

* add isCachingEnabled check to SpeedGooseCacheAutoCleaner hooks ([#155](https://github.com/arqo123/speedgoose/issues/155)) ([8925da9](https://github.com/arqo123/speedgoose/commit/8925da9cd75e1712b9222c5582e419f9caf6ac07)), closes [#151](https://github.com/arqo123/speedgoose/issues/151)

## [2.1.9](https://github.com/arqo123/speedgoose/compare/v2.1.8...v2.1.9) (2026-01-24)


### Bug Fixes

* **docs:** fix Mermaid diagram syntax in README ([8a73313](https://github.com/arqo123/speedgoose/commit/8a733139584fcfcf9e7529e2820b1432683d8f86))

## [2.1.8](https://github.com/arqo123/speedgoose/compare/v2.1.7...v2.1.8) (2026-01-21)


### Bug Fixes

* **cachePopulate:** correctly populate an array of references with broken relations ([#152](https://github.com/arqo123/speedgoose/issues/152)) ([4b41679](https://github.com/arqo123/speedgoose/commit/4b41679373094e50d0d738778a5550896da1e732))

## [2.1.7](https://github.com/arqo123/speedgoose/compare/v2.1.6...v2.1.7) (2026-01-21)


### Bug Fixes

* **ci:** detect new release from semantic-release output ([5895d52](https://github.com/arqo123/speedgoose/commit/5895d528f23800622ab597eb7977168e01043abc))
* configure npm for OIDC trusted publishers ([4f63d09](https://github.com/arqo123/speedgoose/commit/4f63d0918346533dd644820e4996b14eaf01562e))
* retry npm publish with OIDC (no registry-url) ([8d85193](https://github.com/arqo123/speedgoose/commit/8d851937d4a9824ff8c9da7ba01e219c8ada250b))
* update npm to latest for OIDC trusted publishers (requires >= 11.5.1) ([0585e51](https://github.com/arqo123/speedgoose/commit/0585e51619369fc1cac8d7a76b9457441029f3ef))

## [2.1.7](https://github.com/arqo123/speedgoose/compare/v2.1.6...v2.1.7) (2026-01-21)


### Bug Fixes

* **ci:** detect new release from semantic-release output ([5895d52](https://github.com/arqo123/speedgoose/commit/5895d528f23800622ab597eb7977168e01043abc))
* configure npm for OIDC trusted publishers ([4f63d09](https://github.com/arqo123/speedgoose/commit/4f63d0918346533dd644820e4996b14eaf01562e))
* retry npm publish with OIDC (no registry-url) ([8d85193](https://github.com/arqo123/speedgoose/commit/8d851937d4a9824ff8c9da7ba01e219c8ada250b))

## [2.1.7](https://github.com/arqo123/speedgoose/compare/v2.1.6...v2.1.7) (2026-01-21)


### Bug Fixes

* **ci:** detect new release from semantic-release output ([5895d52](https://github.com/arqo123/speedgoose/commit/5895d528f23800622ab597eb7977168e01043abc))
* retry npm publish with OIDC (no registry-url) ([8d85193](https://github.com/arqo123/speedgoose/commit/8d851937d4a9824ff8c9da7ba01e219c8ada250b))

## [2.1.7](https://github.com/arqo123/speedgoose/compare/v2.1.6...v2.1.7) (2026-01-21)


### Bug Fixes

* **ci:** detect new release from semantic-release output ([5895d52](https://github.com/arqo123/speedgoose/commit/5895d528f23800622ab597eb7977168e01043abc))

## [2.1.6](https://github.com/arqo123/speedgoose/compare/v2.1.5...v2.1.6) (2026-01-21)


### Bug Fixes

* **deps)(deps-dev:** bump eslint from 9.31.0 to 9.33.0 ([#112](https://github.com/arqo123/speedgoose/issues/112)) ([fbb327d](https://github.com/arqo123/speedgoose/commit/fbb327dad5d5031367e1cbe808a7dafdab65594f))
* **getValueFromCache:** should return null in case the value was not found in the cache ([#154](https://github.com/arqo123/speedgoose/issues/154)) ([0d72949](https://github.com/arqo123/speedgoose/commit/0d7294947b8499612049977d6b34ae0cc0c98bb5))
* trigger release after CI/CD migration to OIDC trusted publishers ([858b5b4](https://github.com/arqo123/speedgoose/commit/858b5b4bcb7c5d87f1fefd574765a81a0ae9b6cd))


### Reverts

* undo failed 2.1.6 release to retry publish ([06c1038](https://github.com/arqo123/speedgoose/commit/06c1038ca5e5d964b4da1afcf52c9e6de0812a10))

## [2.1.6](https://github.com/arqo123/speedgoose/compare/v2.1.5...v2.1.6) (2026-01-21)


### Bug Fixes

* **deps)(deps-dev:** bump eslint from 9.31.0 to 9.33.0 ([#112](https://github.com/arqo123/speedgoose/issues/112)) ([fbb327d](https://github.com/arqo123/speedgoose/commit/fbb327dad5d5031367e1cbe808a7dafdab65594f))
* **getValueFromCache:** should return null in case the value was not found in the cache ([#154](https://github.com/arqo123/speedgoose/issues/154)) ([0d72949](https://github.com/arqo123/speedgoose/commit/0d7294947b8499612049977d6b34ae0cc0c98bb5))


### Reverts

* undo failed 2.1.6 release to retry publish ([06c1038](https://github.com/arqo123/speedgoose/commit/06c1038ca5e5d964b4da1afcf52c9e6de0812a10))

## [2.1.5](https://github.com/arqo123/speedgoose/compare/v2.1.4...v2.1.5) (2025-07-24)


### Bug Fixes

* **deps)(deps:** bump ioredis from 5.4.1 to 5.6.1 ([#105](https://github.com/arqo123/speedgoose/issues/105)) ([f2def60](https://github.com/arqo123/speedgoose/commit/f2def60ecd5cb61a6ea55a4b47ed8240bcfd0c2b))
* **release:** update commit-analyzer configuration for improved release rules ([02675a3](https://github.com/arqo123/speedgoose/commit/02675a331c547d595c87d80dea376f5fc67b3005))

## [2.1.4](https://github.com/arqo123/speedgoose/compare/v2.1.3...v2.1.4) (2025-07-24)


### Bug Fixes

* **deps:** update target branch to master and change commit message prefix ([8b8c4c0](https://github.com/arqo123/speedgoose/commit/8b8c4c0f7a204ae722b46a0fd70c3f0e4f806960))

## [2.1.3](https://github.com/arqo123/speedgoose/compare/v2.1.2...v2.1.3) (2025-07-18)


### Bug Fixes

* add prepare script to package.json for build automation ([#99](https://github.com/arqo123/speedgoose/issues/99)) ([6fbe508](https://github.com/arqo123/speedgoose/commit/6fbe508d108d268e3c744057b5e5e6c8d4f62468))

## [2.1.2](https://github.com/arqo123/speedgoose/compare/v2.1.1...v2.1.2) (2025-07-16)


### Bug Fixes

* **pipeline:** remove unnecessary steps and streamline semantic-release execution ([30f3e3b](https://github.com/arqo123/speedgoose/commit/30f3e3ba84ee6b3f7e20996df91a6a6d60055067))
* restore import of hydrateResults in extendQuery.ts ([aa83f82](https://github.com/arqo123/speedgoose/commit/aa83f82b61d914d17cb3b0290d6698db1fa7584a))
* update pipeline configuration and add release workflow ([6c51368](https://github.com/arqo123/speedgoose/commit/6c51368bc203d91a5eac572b9b51234bf5baa84b))

## [2.1.1](https://github.com/arqo123/speedgoose/compare/v2.1.0...v2.1.1) (2025-07-16)


### Bug Fixes

* **pipeline:** add steps to fetch and list git tags before running semantic-release ([459f755](https://github.com/arqo123/speedgoose/commit/459f755d040928e62c429eaa331c84d5f964fc9f))

### Changelog

All notable changes to this project will be documented in this file. Dates are displayed in UTC.

Generated by [`auto-changelog`](https://github.com/CookPete/auto-changelog).

#### [v2.0.13](https://github.com/arqo123/speedgoose/compare/v2.0.12...v2.0.13)

- fix(hydration): optional chaining for ref reading in getReferenceModelNameFromSchema [`#87`](https://github.com/arqo123/speedgoose/pull/87)

#### [v2.0.12](https://github.com/arqo123/speedgoose/compare/v2.0.11...v2.0.12)

> 15 March 2024

- 84 speedgoose typeerror cannot read properties of null reading  [`#85`](https://github.com/arqo123/speedgoose/pull/85)

#### [v2.0.11](https://github.com/arqo123/speedgoose/compare/v2.0.10...v2.0.11)

> 10 March 2024

- fix(modelCache): fixed model cache clearing [`#83`](https://github.com/arqo123/speedgoose/pull/83)
- docs(readme): fixed typo in readme.md [`3cfe343`](https://github.com/arqo123/speedgoose/commit/3cfe343b4f2c4dd1dad33459edee58418a33e84c)

#### [v2.0.10](https://github.com/arqo123/speedgoose/compare/v2.0.9...v2.0.10)

> 9 March 2024

- Feat/redis config [`#81`](https://github.com/arqo123/speedgoose/pull/81)
- fix(count): fixed 0 values caching for count operations [`#79`](https://github.com/arqo123/speedgoose/pull/79)
- 77 regex is not working with cache layer [`#78`](https://github.com/arqo123/speedgoose/pull/78)

#### [v2.0.9](https://github.com/arqo123/speedgoose/compare/v2.0.8...v2.0.9)

> 29 February 2024

- 73 iscached issue [`#74`](https://github.com/arqo123/speedgoose/pull/74)
- Create tea.yaml [`#71`](https://github.com/arqo123/speedgoose/pull/71)

### [v2.0.8](https://github.com/arqo123/speedgoose/compare/v1.2.24...v2.0.8)

> 11 February 2024

- Handle empty schema.options.type array, fixes #68 [`#69`](https://github.com/arqo123/speedgoose/pull/69)
- feat(isCached): added abbility to check if key is cached [`#61`](https://github.com/arqo123/speedgoose/pull/61)
- chore(bumped-dependencies): bumped mongoose and other deps to latests… [`#57`](https://github.com/arqo123/speedgoose/pull/57)
- Update README.md [`#55`](https://github.com/arqo123/speedgoose/pull/55)
- Handle empty schema.options.type array, fixes #68 (#69) [`#68`](https://github.com/arqo123/speedgoose/issues/68)
- chore(bumped-dependencies): bumped mongoose and other deps to latests versions [`dba4e5e`](https://github.com/arqo123/speedgoose/commit/dba4e5ee57080c634b969c10e872c1f059dc1666)
- docs(readme): updated readme file to support new options [`ea1a7ea`](https://github.com/arqo123/speedgoose/commit/ea1a7ea8e7195561dbd183a0af58894544b07b78)
- Create FUNDING.yml [`56ceb7f`](https://github.com/arqo123/speedgoose/commit/56ceb7f0260e4daaf56c6b5eccfe6afdadd68d23)

#### [v1.2.24](https://github.com/arqo123/speedgoose/compare/v1.2.23...v1.2.24)

> 3 June 2023

- 47 ttl auto refresh expiring time when read operation is performed [`#54`](https://github.com/arqo123/speedgoose/pull/54)
- feat(refresh-ttl): added logic to refresh ttl on read [`25a455c`](https://github.com/arqo123/speedgoose/commit/25a455c73736eaab11150119a2c98ef0efd85a86)
- test(coverage): fixed test coverage [`63be73f`](https://github.com/arqo123/speedgoose/commit/63be73f72043205a5d41c5299cf90c204734a96b)
- test(coverage): fixed test coverage [`4877fe3`](https://github.com/arqo123/speedgoose/commit/4877fe373356735ab1fb1e2eb20f45f05f667a1e)

#### [v1.2.23](https://github.com/arqo123/speedgoose/compare/v1.2.22...v1.2.23)

> 10 February 2023

#### [v1.2.22](https://github.com/arqo123/speedgoose/compare/v1.2.20...v1.2.22)

> 10 February 2023

- fix(husky): temporary disabled husky hooks [`69f8670`](https://github.com/arqo123/speedgoose/commit/69f8670a3312fdc389f776d987181f51e7eb45dd)
- Update README.md [`1a9a3c8`](https://github.com/arqo123/speedgoose/commit/1a9a3c8eedc44a3d332ac3b6c1a3a9f4951896a1)

#### [v1.2.20](https://github.com/arqo123/speedgoose/compare/v1.2.19...v1.2.20)

> 5 February 2023

- Style/linter hooks [`#48`](https://github.com/arqo123/speedgoose/pull/48)
- style(eslint): extended eslint rules and added prettier [`388cab0`](https://github.com/arqo123/speedgoose/commit/388cab0dfbaf16f84426cfd8df61741557174df9)
- chore(commitlit): added commitlinter hooks [`8c6d4a7`](https://github.com/arqo123/speedgoose/commit/8c6d4a7868710328c0562685ac3d2b1fd8715229)
- chore(prepush): added prepush as hook [`d21e44c`](https://github.com/arqo123/speedgoose/commit/d21e44cfeddf418e7b41259a922784b86be1f5d5)

#### [v1.2.19](https://github.com/arqo123/speedgoose/compare/v1.2.18...v1.2.19)

> 2 February 2023

- Fix in memory cache ttl [`#46`](https://github.com/arqo123/speedgoose/pull/46)
- fix(inMemoryStrategy): fixed in memory cache strategy multiplier [`07e0fc0`](https://github.com/arqo123/speedgoose/commit/07e0fc0b9278c19e21ba846563478fc2cc5ae353)

#### [v1.2.18](https://github.com/arqo123/speedgoose/compare/v1.2.17...v1.2.18)

> 18 January 2023

- build(dependency): bumped dependencies to latest versions [`#44`](https://github.com/arqo123/speedgoose/pull/44)
- fix(plugin): fixed plugin events on non multitenant environment [`#42`](https://github.com/arqo123/speedgoose/pull/42)

#### [v1.2.17](https://github.com/arqo123/speedgoose/compare/v1.2.16...v1.2.17)

> 10 December 2022

#### [v1.2.16](https://github.com/arqo123/speedgoose/compare/v1.2.15...v1.2.16)

> 10 December 2022

- fix(plugin): removed check in plugin [`#40`](https://github.com/arqo123/speedgoose/pull/40)

#### [v1.2.15](https://github.com/arqo123/speedgoose/compare/v1.2.14...v1.2.15)

> 10 December 2022

#### [v1.2.14](https://github.com/arqo123/speedgoose/compare/v1.2.13...v1.2.14)

> 10 December 2022

#### [v1.2.13](https://github.com/arqo123/speedgoose/compare/v1.2.12...v1.2.13)

> 10 December 2022

- test(isCachingEnabled): added tests for isCachingEnabled function [`#39`](https://github.com/arqo123/speedgoose/pull/39)
- feat(config): added option to toggle caching in config [`#38`](https://github.com/arqo123/speedgoose/pull/38)

#### [v1.2.12](https://github.com/arqo123/speedgoose/compare/v1.2.11...v1.2.12)

> 5 November 2022

- fix(hydration): fixing problem with removing _id from mongoose twicel… [`#36`](https://github.com/arqo123/speedgoose/pull/36)
- fix(hydration): fixing problem with removing _id from mongoose twicely hydrated documents [`1727d80`](https://github.com/arqo123/speedgoose/commit/1727d8038ce03fbb28cfc24cc7561789fa61a9aa)

#### [v1.2.11](https://github.com/arqo123/speedgoose/compare/v1.2.10...v1.2.11)

> 4 November 2022

- feat(hydration): optimized hydration to hydrate only populated docume… [`#35`](https://github.com/arqo123/speedgoose/pull/35)
- feat(hydration): optimized hydration to hydrate only populated document and avoid running hydration on ids [`d4bb2f9`](https://github.com/arqo123/speedgoose/commit/d4bb2f9f8ef57ffce277c2cb55afdaa911f8e358)

#### [v1.2.10](https://github.com/arqo123/speedgoose/compare/v1.2.9...v1.2.10)

> 23 October 2022

- Conditional hydrating [`#34`](https://github.com/arqo123/speedgoose/pull/34)
- test(redisStrategy): added tests for redis strategy [`a40a194`](https://github.com/arqo123/speedgoose/commit/a40a1940fbb26dac9ab7a800580fca533fd992e2)
- feat(hydration): added conditional hydration [`261d350`](https://github.com/arqo123/speedgoose/commit/261d35069431dae8fccf8bb88c6b8bbca5282b56)
- style(typos): fixed typos in variable names and docs [`70faa00`](https://github.com/arqo123/speedgoose/commit/70faa00e3ff09a98302f0cf9a18819eb6c1fc1c6)

#### [v1.2.9](https://github.com/arqo123/speedgoose/compare/v1.2.8...v1.2.9)

> 6 October 2022

- Weekly update [`#33`](https://github.com/arqo123/speedgoose/pull/33)
- build(dependency): bumped dependencies [`ab55245`](https://github.com/arqo123/speedgoose/commit/ab55245a38005b143910ceee0f88c63d80431ff8)
- fix(plugin): added check if the model exist before calling cache clear [`0b523b0`](https://github.com/arqo123/speedgoose/commit/0b523b04697643aa222d1bb9e4391bed069ff555)
- test(mongooseUtils): updated tests of mongoose utils [`a025b3b`](https://github.com/arqo123/speedgoose/commit/a025b3b85e113669cef96a2cb05f1d6cd2c013a1)

#### [v1.2.8](https://github.com/arqo123/speedgoose/compare/v1.2.7...v1.2.8)

> 1 October 2022

- fix(cacheKey): fixed the way of adding projected keys into cacheKey [`#32`](https://github.com/arqo123/speedgoose/pull/32)
- Fixed grammar rules in readme [`477063f`](https://github.com/arqo123/speedgoose/commit/477063f36f7702aaf09e06deb4ac35940dcc88d8)

#### [v1.2.7](https://github.com/arqo123/speedgoose/compare/v1.2.6...v1.2.7)

> 30 September 2022

- build(dependecy): bumped common dependencies [`#31`](https://github.com/arqo123/speedgoose/pull/31)
- 29 about some update and delete operation in the code [`#30`](https://github.com/arqo123/speedgoose/pull/30)
- test(hydrationUtils): updated hydration utils [`#28`](https://github.com/arqo123/speedgoose/pull/28)
- Testing utils [`#27`](https://github.com/arqo123/speedgoose/pull/27)
- test(cacheClientUtils): added tests for setKeyInResultsCaches and clearCachedResultsForModel [`026c799`](https://github.com/arqo123/speedgoose/commit/026c799fdb4f7f8b558f94ff77e3dd7487d4abc1)
- feat(plugin): added support for more mongoose events [`dc91075`](https://github.com/arqo123/speedgoose/commit/dc91075e59246ad5bb926365d8b4b63c38ea119c)
- test(debugUtils): added tests for setupDebugger [`f676647`](https://github.com/arqo123/speedgoose/commit/f6766476471582d21b0980bdd4d267c17ebc4df4)

#### [v1.2.6](https://github.com/arqo123/speedgoose/compare/v1.2.5...v1.2.6)

> 16 September 2022

- test(cacheKeyUtils): added tests for clearCacheForKey and addValueToI… [`#26`](https://github.com/arqo123/speedgoose/pull/26)
- Hydration utils tests + refactor [`#25`](https://github.com/arqo123/speedgoose/pull/25)
- test(all): fixed tests setup, and extended utils tests [`#24`](https://github.com/arqo123/speedgoose/pull/24)
- Testing redis utils [`#23`](https://github.com/arqo123/speedgoose/pull/23)
- test(cacheKeyUtils): added tests for cached key utils [`#22`](https://github.com/arqo123/speedgoose/pull/22)
- test(utils): upgraded tests types and added hydrationUtils test [`0aa6325`](https://github.com/arqo123/speedgoose/commit/0aa6325421f2148e0ae5ffc7ed1f53b9e93f018b)
- build(dependency): updated dependency [`eeaa367`](https://github.com/arqo123/speedgoose/commit/eeaa3673e5e9491606cc7e190f1cc52639f06e1a)
- test(cacheKeyUtils): added tests for clearCacheForKey and addValueToInternalCachedSet [`80ee9f0`](https://github.com/arqo123/speedgoose/commit/80ee9f004419bcb9a4d4e3f09fbdd09e843ce3a4)

#### [v1.2.5](https://github.com/arqo123/speedgoose/compare/v1.2.4...v1.2.5)

> 11 September 2022

- build(coverage): added codecov integration [`#21`](https://github.com/arqo123/speedgoose/pull/21)
- Fixing code quality, and bumping dependencies [`#20`](https://github.com/arqo123/speedgoose/pull/20)
- build(dependency): bumped code dependency versions [`560756a`](https://github.com/arqo123/speedgoose/commit/560756a8c67a2ab18607275d5c6f99fbce0b275c)
- style(linter): improved code quality by fixing types [`eb6546b`](https://github.com/arqo123/speedgoose/commit/eb6546b7b83cd2fd128ee769309f9451286fa273)
- style(linter) fixed linter warnings [`2b146f2`](https://github.com/arqo123/speedgoose/commit/2b146f25c1e9545032a91e55e6e977a0f9024318)

#### [v1.2.4](https://github.com/arqo123/speedgoose/compare/v1.2.3...v1.2.4)

> 10 September 2022

- Preventing sets overwriting [`#19`](https://github.com/arqo123/speedgoose/pull/19)
- test(utils): added test for addValueToInternalCachedSet , new queues logic and fixed tests of debugger utils [`6a58e46`](https://github.com/arqo123/speedgoose/commit/6a58e4652c5c998fdc4e6ae40291cdd9a610e95a)
- fix(concurent saves): fixed concurent saves for sets data with saving in queues [`78d4cc1`](https://github.com/arqo123/speedgoose/commit/78d4cc19ecdbfb0d0ba3a173f988ab53e6ed56ea)

#### [v1.2.3](https://github.com/arqo123/speedgoose/compare/v1.2.2...v1.2.3)

> 8 September 2022

- Testing caching client [`#18`](https://github.com/arqo123/speedgoose/pull/18)
- build(dependencies): bumped dependencies [`370a731`](https://github.com/arqo123/speedgoose/commit/370a731667b82851a5d7baac079918e96e4d4d9b)
- test(caching clinet + wrapper) updated tests of caching clients and wrapper [`f784501`](https://github.com/arqo123/speedgoose/commit/f784501e4843dbbfccc3094cfed82aae4e61ea64)
- style(utils): fixed order of functions [`46d8081`](https://github.com/arqo123/speedgoose/commit/46d808142cff0db95425e400163dffdb819e77c9)

#### [v1.2.2](https://github.com/arqo123/speedgoose/compare/v1.2.1...v1.2.2)

> 7 September 2022

- fix(addValueToCache): fixed ttl problem with results cache [`9595916`](https://github.com/arqo123/speedgoose/commit/9595916ffdadcef3b0a7f155c24f5658d0a3bac9)

#### [v1.2.1](https://github.com/arqo123/speedgoose/compare/v1.2.0...v1.2.1)

> 7 September 2022

- fix(config): fixed default caching strategy in config [`33abb50`](https://github.com/arqo123/speedgoose/commit/33abb50756b8c907abf514c215504c7f4df459eb)

#### [v1.2.0](https://github.com/arqo123/speedgoose/compare/v1.1.3...v1.2.0)

> 5 September 2022

- feat(cacheClient): added support for in memory cache strategy [`#16`](https://github.com/arqo123/speedgoose/pull/16)

#### [v1.1.3](https://github.com/arqo123/speedgoose/compare/v1.1.2...v1.1.3)

> 29 August 2022

- Debugging mode fixes [`#14`](https://github.com/arqo123/speedgoose/pull/14)
- Optional chaining fix in debugger [`#13`](https://github.com/arqo123/speedgoose/pull/13)
- docs(readme): fixed order of section in readme [`cf2ce31`](https://github.com/arqo123/speedgoose/commit/cf2ce31d5eef0d3aa4b6c88c7dd7927b75bc2b11)
- feat(clearCacheForRecordId): added method for manually trigger cache clear for given recordId [`d705545`](https://github.com/arqo123/speedgoose/commit/d7055454d1a907bd7eb41c66935719db0ec34f47)
- fix(debug): limiting debug mode for given modueles with spraeding [`62d4d1a`](https://github.com/arqo123/speedgoose/commit/62d4d1aa9fc3c0df8fcd51de9242ce1e9ab0efa2)

#### [v1.1.2](https://github.com/arqo123/speedgoose/compare/v1.1.1...v1.1.2)

> 28 August 2022

- fix(debug): fixed optional chaining in debugger context [`7a9e5f1`](https://github.com/arqo123/speedgoose/commit/7a9e5f1a26e46f347aac2078a3e39dcefed7e8c2)

#### [v1.1.1](https://github.com/arqo123/speedgoose/compare/v1.1.0...v1.1.1)

> 28 August 2022

- Adding debug mode [`#12`](https://github.com/arqo123/speedgoose/pull/12)
- feat(redis): replaced most of the methods with calls directly to the … [`#11`](https://github.com/arqo123/speedgoose/pull/11)
- build(dependency): bumped dependencies [`65f64a4`](https://github.com/arqo123/speedgoose/commit/65f64a4d7d9cf6de15aa9d2fc38c2e7f4e22e2c1)
- feat(debug): adding debug mode [`35e3857`](https://github.com/arqo123/speedgoose/commit/35e38572e8b6033d6eaa53be0d95f723da681f7f)
- test(debug): added tests for debugUtils [`1451303`](https://github.com/arqo123/speedgoose/commit/1451303f3a0fd9884e4e3a22e906c8400ed26f85)

#### [v1.1.0](https://github.com/arqo123/speedgoose/compare/v1.0.18...v1.1.0)

> 22 August 2022

- Unit testing mongoose utils [`#10`](https://github.com/arqo123/speedgoose/pull/10)
- feat(redis): replaced most of the methods with calls directly to the redis, instead of KeyvRedis [`c23458e`](https://github.com/arqo123/speedgoose/commit/c23458e80003bc6eed030bf6cc12a5456c8c5115)
- test(utils): added mongooseUtils test and commonUtils tests [`69dab4d`](https://github.com/arqo123/speedgoose/commit/69dab4d0d919aaba018e14a408d6f29a5558202d)
- docs(readme): updated roadmap in readme [`71f3b20`](https://github.com/arqo123/speedgoose/commit/71f3b207f4ec7bea7954bc3746ffb2efedec8d26)

#### [v1.0.18](https://github.com/arqo123/speedgoose/compare/v1.0.16...v1.0.18)

> 16 August 2022

- Unit testing query utils [`#9`](https://github.com/arqo123/speedgoose/pull/9)
- refactor(utils): splited utils into separated files [`1018e05`](https://github.com/arqo123/speedgoose/commit/1018e058368a0798e41fd57b035538083e4d056f)
- test(queryUtils): added test for query utils [`46e3ed3`](https://github.com/arqo123/speedgoose/commit/46e3ed362b7eb09ed7377202e77a8606367ddf49)
- build(dependency): bumped mongoose version to 6.X.X [`25d4d57`](https://github.com/arqo123/speedgoose/commit/25d4d5780dddbf7ec5861372d8b46999c7651b6b)

#### [v1.0.16](https://github.com/arqo123/speedgoose/compare/v1.0.15...v1.0.16)

> 12 August 2022

- feat(all): prevented multiple plugin loads, updated readme and added … [`#8`](https://github.com/arqo123/speedgoose/pull/8)
- chore(test): added more tests for testing wrapper.ts file - applySpee… [`#7`](https://github.com/arqo123/speedgoose/pull/7)
- Added github actions with linting and test [`#6`](https://github.com/arqo123/speedgoose/pull/6)
- Hydration cache instance synchronization [`#5`](https://github.com/arqo123/speedgoose/pull/5)
- Deep hydration [`#4`](https://github.com/arqo123/speedgoose/pull/4)
- chore(github-actions): added first version of github actions with first test and linter [`f1a19a2`](https://github.com/arqo123/speedgoose/commit/f1a19a2ff85595f76921c14788b2953cc2203314)
- feat(all): prevented multiple plugin loads, updated readme and added added clearCachedResultsForModel method [`9681c73`](https://github.com/arqo123/speedgoose/commit/9681c73ae8d64651e4400776c1f9483839776684)
- chore(test): added more tests for testing wrapper.ts file - applySpeedGooseCacheLayer function [`259207f`](https://github.com/arqo123/speedgoose/commit/259207f395367abb9a926393d7e51482033aefe7)

#### [v1.0.15](https://github.com/arqo123/speedgoose/compare/v1.0.14...v1.0.15)

> 8 August 2022

- feat(hydration): added for clearing cache in other nodejs processes with redis pub/sub eventing [`aa1f2e3`](https://github.com/arqo123/speedgoose/commit/aa1f2e333739dbbae6290923ccb3256259a720d7)

#### [v1.0.14](https://github.com/arqo123/speedgoose/compare/v1.0.13...v1.0.14)

> 7 August 2022

- feat(hydration): added deep hydration and extended single records cache key with populated paths [`f74ef8a`](https://github.com/arqo123/speedgoose/commit/f74ef8a7729750531d2261155cc55a7c71c151d7)

#### [v1.0.13](https://github.com/arqo123/speedgoose/compare/v1.0.12...v1.0.13)

> 7 August 2022

- fix(cache-key-generation): fixed generateCacheKeyForRecordAndModelName by removing unnecessary sign at the end of key [`eedc81a`](https://github.com/arqo123/speedgoose/commit/eedc81abd701a2d6697227e13dbe7f960e6244d7)

#### [v1.0.12](https://github.com/arqo123/speedgoose/compare/v1.0.11...v1.0.12)

> 6 August 2022

- Multitenancy support  [`#3`](https://github.com/arqo123/speedgoose/pull/3)
- feat(multitenancy): Added multitenancy support [`c9a70f9`](https://github.com/arqo123/speedgoose/commit/c9a70f934cd05f80cfe714cd9cc2efb389c39a03)

#### [v1.0.11](https://github.com/arqo123/speedgoose/compare/v1.0.10...v1.0.11)

> 4 August 2022

- Update README.md [`007dea3`](https://github.com/arqo123/speedgoose/commit/007dea304f078a324f41521387e0c9532fec683e)
- Update README.md [`86f20ad`](https://github.com/arqo123/speedgoose/commit/86f20adc3d3b5cc7bdfb2f3fa3167a1c135565f8)
- Update README.md [`a19236d`](https://github.com/arqo123/speedgoose/commit/a19236d2db82291b164d491a4b2bc126036a42eb)

#### v1.0.10

> 3 August 2022

- fix(plugin): fixed declaration of export for plugin [`#2`](https://github.com/arqo123/speedgoose/pull/2)
- feat(all): added first version of build config, and fixed hydration p… [`#1`](https://github.com/arqo123/speedgoose/pull/1)
- feat(all): added first version of build config, and fixed hydration problems" [`422b312`](https://github.com/arqo123/speedgoose/commit/422b3121a2aa82e967dad89722cd3dee583b403a)
- Update README.md [`327b310`](https://github.com/arqo123/speedgoose/commit/327b3103439571d6352d61349bbfca280f62c34c)
- Initial commit [`2bca3e5`](https://github.com/arqo123/speedgoose/commit/2bca3e577f14d7686286fbf80540e340d4f0a9dd)
