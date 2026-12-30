# Changelog

## [Unreleased]

## [0.0.12] - 2026-12-30

### Changed

-  The "No API breakage" job of `reusable-ci.yml` accepts a removed or retyped
    setting when a `**Breaking` entry of the unreleased changelog section names
    it. Without one it still fails. Before, a preset could never drop a setting
    its tool no longer accepts. The check is `scripts/check-api-shape.mjs`, with
    tests.
-  semver 7.8.6, postcss-selector-parser 7.2.1 and es-toolkit 1.54.0 in the
    lockfile, and nine GitHub Actions updates.

### Security

-  The `vite` override moves to ~8.3.8, past GHSA-p4f5-76q4-ffq7. 8.4 is left
    out for now: it adds a package, `napi-windows-process-start-time`.
-  The `minimatch` override moves to ^11.0.25, past GHSA-p9q2-3w37-w9wr.

## [0.0.11] - 2026-12-13

### Fixed

- Serve the `README.md` brand logo (`https://cloudcdn.pro/config/v1/logos/config.svg`) and terminal demo (`https://cloudcdn.pro/config/v1/images/demo-0.0.11.gif`) from `cloudcdn.pro` instead of relative repository paths so both render on `npmjs.com`.
- Update `SECURITY.md` supported version table from placeholder `1.x` entries to the active `0.0.11` release line.

## [0.0.10] - 2026-12-13

### Security

-  npm overrides raise `glob` to ^14.0.6, `minimatch` to ^11.0.10 and add
    `cross-spawn ^7.1.2`, moving `package-lock.json` off glob 14.0.3
    (GHSA-qxr8-q827-836c), minimatch 11.0.4 (GHSA-cf2h-pxjq-68xw,
    GHSA-hqmv-qgp3-jx75, GHSA-c859-jr93-m5j4, GHSA-3924-r96c-gp9w) and
    cross-spawn 7.0.6 (GHSA-ghv9-86vm-4v8m, GHSA-m6qr-m48x-3xhh).

### Changed

-  Synchronize family preset dependencies to `^0.0.10` across seventeen
    JavaScript presets (`biome`, `browserslist`, `commitlint`, `docker`,
    `jsdoc`, `knip`, `lefthook`, `markdownlint`, `mocha`, `oxlint`,
    `playwright`, `prettier`, `size-limit`, `stylelint`, `tailwindcss`,
    `tsconfig`, and `vitest`), keep `c8` and `eslint` at `^0.0.9`, and raise
    optional peer ranges for `remark-config` (`^0.0.9`) and
    `semantic-release-config` (`^0.0.10`).
-  `reusable-security.yml`'s OSV scan honours `.github/security-exceptions.json`:
    a passing audit gate writes the exceptions as `osv-scanner.toml`, each
    ignore lapsing on the exception's expiry, so OSV no longer fails on an
    advisory the register already accepts. A committed `osv-scanner.toml` is
    refused. See `docs/POLICIES.md`.
-  Align repository governance and L3 compliance metadata (`.compliance.yml`,
    `CITATION.cff`, and SHA-pinned GitHub Actions workflows).

## [0.0.9] - 2026-11-16

### Changed

- Synchronize version to 0.0.9 across the config family and merge dependency updates.

### Added

-  `reusable-security.yml` reads an optional `.github/security-exceptions.json`
    in the calling repository: documented, time-bounded exceptions for
    advisories that cannot be fixed (for example inside the npm CLI that
    `@semantic-release/npm` bundles). An advisory passes only while a current
    exception names it; an expired, overdue or stale exception fails the job.
    Without the file, the job runs as before. See `docs/POLICIES.md`.

### Security

-  `package-lock.json` moves serialize-javascript 7.1.2 to 7.1.4 (fixed
    from 7.1.3, low; it comes in through mocha 12 under
    `@sebastienrousseau/mocha-config`), matching mocha-config.
-  npm overrides now force `serialize-javascript ^7.1.4` (the override allowed
    7.1.2), `minimatch ^11.0.1`, `glob ^14.0.2` and `re2js ^2.8.7`
    (GHSA-g3hv-75wg-m249, GHSA-3g3m-2fjr-6pw4 and the re2js advisory fixed in
    2.8.7, via markdownlint 0.42), keyed by name because npm 10 ignores a
    range-keyed override that breaks the dependant's range.

## [0.0.8]

### Fixed

-  The README claimed the ISC licence (it is Apache-2.0 OR MIT) and SLSA
    provenance (no published version has it), and said all 21 presets
    install with the suite; it now follows the repository README
    template, with every claim checked against the repository.

### Changed

-  `publish.yml` releases to npm with trusted publishing (OIDC) instead of
    the `NPM_TOKEN` secret, which npm rejected when 0.0.7 was released, so
    0.0.7 went out without provenance. The trusted publisher may only stage:
    CI runs `npm stage publish --provenance`, and a maintainer makes the
    version public with `npm stage approve <id>` and their 2FA.
-  `npm run lint` runs ESLint (with the complexity ceilings), Prettier, tsc
    on the type declarations and markdownlint, all with the family presets,
    and CI runs it on every pull request. It previously re-ran the tests.
-  Sources are formatted with the family Prettier preset.

### Added

-  `docs/POLICIES.md`: toolchain floor, versioning, dependency and release
    policies.
-  `.github/demo.gif`, rendered from `.github/demo.tape` by `npm run demo`.

## [0.0.7]

Released in lockstep with the configuration family at 0.0.7; 0.0.3 to
0.0.6 were never published for this package.

### Fixed

-  Every documented subpath (`@sebastienrousseau/config/eslint` and the
  other 20) threw `ERR_INVALID_PACKAGE_TARGET`; `exports` now points each
  one at a re-export in `presets/`.
-  `import { eslint } from "@sebastienrousseau/config"`, as shown in the
  README, was a `SyntaxError`; `index.mjs` now exports each required
  preset by name.
-  TypeScript: `index.d.ts` declared `export default` for a CommonJS
  module. It now uses `export =`, `index.d.mts` types the ESM entry
  (default and named exports), and every subpath has a declaration.
-  The README's Node badge said 18; the floor is Node 20 (`engines`).
-  The package now ships `LICENSE-APACHE` and `LICENSE-MIT`, the licence
  texts `LICENSE` refers to; earlier tarballs carried neither.

### Changed

-  `@sebastienrousseau/remark-config` and
  `@sebastienrousseau/semantic-release-config` are optional peer
  dependencies instead of dependencies. Their toolchains carried
  advisories with no reachable fix (npm's bundled http-cache-semantics,
  ip-address and undici; handlebars; braces). Install them yourself if
  you use those presets; `suite.remark` and `suite.semanticRelease` load
  on first access and name the install command when missing.
-  Dependencies move to the family's 0.0.7 releases, and every advised
  package in the lockfile is constrained to a patched range via
  `overrides`.
-  The shared conformance suite replaces the per-repository tests, and CI
  runs on Node 20, 22 and 24 across Linux, macOS and Windows.
-  Reusable workflows: OpenSSF Scorecard and CodeQL, SHA-pinned actions,
  `npm ci` in the publish workflow, the npm bundled with Node 24 for
  OIDC publishing instead of an unpinned global install, hash-pinned pip
  installs and locked-mode `dotnet restore` in the native probes.

### Known issues

-  `braces` (GHSA-vfj7-8cjw-p6xm, high) still reaches installs through
  stylelint (globby, fast-glob, micromatch). No patched release of braces
  exists.
-  `katex` (GHSA-238p-pmpm-9mq7, low) reaches consumer installs through
  markdownlint 0.42.0 and micromark-extension-math 3.1.0, which requires
  katex ^0.16; the fix is in 0.18.2. This repository's lockfile is
  constrained by `overrides`, but overrides do not apply to consumers.

[0.0.8]: https://github.com/sebastienrousseau/config/compare/v0.0.7...v0.0.8
[0.0.7]: https://github.com/sebastienrousseau/config/compare/v0.0.2...v0.0.7
