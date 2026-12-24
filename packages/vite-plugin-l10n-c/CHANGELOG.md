# Changelog

## [0.4.0](https://github.com/Blosharper/l10n-c/compare/vite-plugin-l10n-c-v0.3.0...vite-plugin-l10n-c-v0.4.0) (2026-12-24)


### ⚠ BREAKING CHANGES

* `l10n-c` and `vite-plugin-l10n-c` no longer ship a CommonJS build. `require()` of either package needs a Node version that can require ES modules (22.12 or later); use `import` otherwise.

### Features

* ship ESM only and build with tsc on TypeScript 7.1 ([#22](https://github.com/Blosharper/l10n-c/issues/22)) ([d3879e6](https://github.com/Blosharper/l10n-c/commit/d3879e649e8e4270a598005039b3882b8e3891a6))


### Dependencies

* The following workspace dependencies were updated
  * dependencies
    * l10n-c bumped from ^0.4.0 to ^0.5.0

## [0.3.0](https://github.com/Blosharper/l10n-c/compare/vite-plugin-l10n-c-v0.2.2...vite-plugin-l10n-c-v0.3.0) (2026-12-20)


### Features

* **l10n-c:** serve the translation manager without Vite ([#19](https://github.com/Blosharper/l10n-c/issues/19)) ([719e176](https://github.com/Blosharper/l10n-c/commit/719e1763f88df1a1f1dced4dc589f160ecab014b)), closes [#18](https://github.com/Blosharper/l10n-c/issues/18)


### Dependencies

* The following workspace dependencies were updated
  * dependencies
    * l10n-c bumped from ^0.3.0 to ^0.4.0

## [0.2.2](https://github.com/Blosharper/l10n-c/compare/vite-plugin-l10n-c-v0.2.1...vite-plugin-l10n-c-v0.2.2) (2026-11-01)


### Dependencies

* The following workspace dependencies were updated
  * dependencies
    * l10n-c bumped from ^0.2.1 to ^0.3.0

## [0.2.1](https://github.com/Blosharper/l10n-c/compare/vite-plugin-l10n-c-v0.2.0...vite-plugin-l10n-c-v0.2.1) (2026-10-28)


### Documentation

* note the working name the packages replaced ([#4](https://github.com/Blosharper/l10n-c/issues/4)) ([54e921d](https://github.com/Blosharper/l10n-c/commit/54e921d9feb96671b8db714817a41c83c760e7c7))


### Dependencies

* The following workspace dependencies were updated
  * dependencies
    * l10n-c bumped from ^0.2.0 to ^0.2.1

## [0.2.0](https://github.com/Blosharper/l10n-c/compare/vite-plugin-l10n-c-v0.1.0...vite-plugin-l10n-c-v0.2.0) (2026-10-28)


### Features

* extract configurable i18n CLI and Vite manager ([#1](https://github.com/Blosharper/l10n-c/issues/1)) ([ae07940](https://github.com/Blosharper/l10n-c/commit/ae07940eb679766968fa2753ecd0e1614d97bb32))


### Dependencies

* The following workspace dependencies were updated
  * dependencies
    * l10n-c bumped from ^0.1.0 to ^0.2.0
