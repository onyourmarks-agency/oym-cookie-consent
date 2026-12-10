# Changelog

All notable changes to this project will be documented in this file.

## [3.6.0] - 2026-12-10

### Changed
- Development now uses Node 26 and pnpm 12. The published package has no `engines` requirement, so projects on older Node versions can keep installing it.
- Updated the build and lint tooling (ESLint 10 with flat config, typescript-eslint 8, svelte-check 4, svelte-preprocess 6, Rollup terser plugin 1) and removed unused dev dependencies.
- Rebuilt `dist/` with Svelte 4.2.20. No functional changes.

### Added
- Unit tests (Vitest) for the cookie, config, permission, consent mode and validation services.
- GitHub Actions workflow that lints, tests, builds and checks that `dist/` is up to date.

## [3.5.2] - 2026-10-14

### Added
- Added `target` property to `ConfigExplanationAnchorType` to allow opening links in new tabs.

## [3.5.1] - 2026-06-04

### Added
- Added `consentModeSetDefault` config option to control sending `gtag('consent', 'default', ...)` during init.

### Changed
- Consent mode `default` call in `init()` is now conditional and only sent when `consentModeSetDefault` is enabled.
- Updated docs with the new option, including usage guidance for projects that set consent defaults before loading this package.
- Updated distributed type definitions to include `consentModeSetDefault` in `ConfigType`.
- Included fresh build artifacts for this release.
