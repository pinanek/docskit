# Changelog

## [0.4.1](https://github.com/pinanek/docskit/compare/v0.4.0...v0.4.1) (2026-12-07)


### Bug Fixes

* **deps:** update workspace dependencies ([fe3fcf3](https://github.com/pinanek/docskit/commit/fe3fcf39df4c7274857371630d4c2c4640abdfecfeff485d5f65159d68dee5cb))
* **dev:** preserve Solid JSX during hydration ([b330b3f](https://github.com/pinanek/docskit/commit/b330b3f15cbd506b2d9b6671f16976e1bb6f0a8c13a9cd979d6cda87c6cdf7ea))

## [0.4.0](https://github.com/pinanek/docskit/compare/v0.3.0...v0.4.0) (2026-12-03)


### ⚠ BREAKING CHANGES

* migrate Docskit to Solid 2

### Features

* migrate Docskit to Solid 2 ([0f77f30](https://github.com/pinanek/docskit/commit/0f77f30b3ebbe730778ffebaa33da1bcf2f55c1b0179ddaf6f330a45043a1de8))


### Performance Improvements

* **docs:** load only code block renderers on the homepage ([2ff81dc](https://github.com/pinanek/docskit/commit/2ff81dcf8c5418596eaf730d528f98a8b09ed2079c142598dfa89aae078239a8))
* **markdown:** load KaTeX styles only on math pages ([a2921ff](https://github.com/pinanek/docskit/commit/a2921ffdb04fdd4a1c156b0137f64eddb06af5183b8923e42921f659712238bb))
* **search:** load result rendering when search opens ([4fed51e](https://github.com/pinanek/docskit/commit/4fed51e7453b39c8ea6a04d001fbdb954ced13b6b28b576e42e6be9350b9f0cb))

## [0.3.0](https://github.com/pinanek/docskit/compare/v0.2.2...v0.3.0) (2026-12-02)


### ⚠ BREAKING CHANGES

* Remove the version and promote commands, versioning configuration, and archived site builds. The sitemap setting is now a boolean.

### Features

* remove documentation versioning ([cc25254](https://github.com/pinanek/docskit/commit/cc2525432334f17f41fd26182f66da0b810bedd236de5fea5f71fbfa012158e2))


### Bug Fixes

* speed up Docskit development and organize public exports ([47c64ff](https://github.com/pinanek/docskit/commit/47c64ff9e53a28bcd4db3a629a657f8b87764672e8c66c6a891081a57bd52180))

## [0.2.2](https://github.com/pinanek/docskit/compare/v0.2.1...v0.2.2) (2026-12-01)


### Bug Fixes

* prebundle Base UI CommonJS shims in development ([6078b51](https://github.com/pinanek/docskit/commit/6078b51802cd99b32643aa760de05f168c0605ff482c78177a3ae392502e2ac4))

## [0.2.1](https://github.com/pinanek/docskit/compare/v0.2.0...v0.2.1) (2026-12-01)


### Bug Fixes

* correct dependency optimization and asset access for pnpm consumers ([3294e58](https://github.com/pinanek/docskit/commit/3294e58798affbdc064a979c0a4765343e47fb1e602c31dc443ca936cbfd7f4a))

## [0.2.0](https://github.com/pinanek/docskit/compare/v0.1.0...v0.2.0) (2026-12-01)


### Features

* add sitemap, Markdown exports, and page actions ([78ad859](https://github.com/pinanek/docskit/commit/78ad859307c93dabbd94299945ac2e658ea8ef237562caedb57faa018521abe2))

## 0.1.0 (2026-12-01)


### Features

* support standalone React pages ([70a3865](https://github.com/pinanek/docskit/commit/70a38652448838046121f8c384128bac4bf4b8f4bde6ca4ddf7c1ffe1e4656cd))
