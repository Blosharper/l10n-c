# Changelog

## [0.5.0](https://github.com/Blosharper/l10n-c/compare/l10n-c-v0.4.0...l10n-c-v0.5.0) (2026-12-24)


### ⚠ BREAKING CHANGES

* `l10n-c` and `vite-plugin-l10n-c` no longer ship a CommonJS build. `require()` of either package needs a Node version that can require ES modules (22.12 or later); use `import` otherwise.

### Features

* ship ESM only and build with tsc on TypeScript 7.1 ([#22](https://github.com/Blosharper/l10n-c/issues/22)) ([d3879e6](https://github.com/Blosharper/l10n-c/commit/d3879e649e8e4270a598005039b3882b8e3891a6))

## [0.4.0](https://github.com/Blosharper/l10n-c/compare/l10n-c-v0.3.0...l10n-c-v0.4.0) (2026-12-20)


### Features

* **l10n-c:** serve the translation manager without Vite ([#19](https://github.com/Blosharper/l10n-c/issues/19)) ([719e176](https://github.com/Blosharper/l10n-c/commit/719e1763f88df1a1f1dced4dc589f160ecab014b)), closes [#18](https://github.com/Blosharper/l10n-c/issues/18)

## [0.3.0](https://github.com/Blosharper/l10n-c/compare/l10n-c-v0.2.1...l10n-c-v0.3.0) (2026-11-01)


### Features

* **cli:** ship an agent skill ([#13](https://github.com/Blosharper/l10n-c/issues/13)) ([3ca20d1](https://github.com/Blosharper/l10n-c/commit/3ca20d1491cf06737657b8d62e9130bc0d38f123))

## [0.2.1](https://github.com/Blosharper/l10n-c/compare/l10n-c-v0.2.0...l10n-c-v0.2.1) (2026-10-28)


### Documentation

* note the working name the packages replaced ([#4](https://github.com/Blosharper/l10n-c/issues/4)) ([54e921d](https://github.com/Blosharper/l10n-c/commit/54e921d9feb96671b8db714817a41c83c760e7c7))

## [0.2.0](https://github.com/Blosharper/l10n-c/compare/l10n-c-v0.1.0...l10n-c-v0.2.0) (2026-10-28)


### Features

* extract configurable i18n CLI and Vite manager ([#1](https://github.com/Blosharper/l10n-c/issues/1)) ([ae07940](https://github.com/Blosharper/l10n-c/commit/ae07940eb679766968fa2753ecd0e1614d97bb32))
