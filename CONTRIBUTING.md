# Contributing

Thanks for helping! This is a small, dependency-free library, so the workflow is short.

## Setup

```sh
npm install          # also builds dist/ (the "prepare" script)
npm start            # static server on http://localhost:5173 (demos, lab, examples)
npm run docs:dev     # documentation site with the live playground
```

## Before opening a pull request

```sh
npm run check        # type-check, unit tests, build, bundle checks
```

- **Library code** lives in `src/`: `core/` (math, no DOM), `css/` (CSS route) and `gpu/`
  (WebGPU route).
- **Public API changes** must update `index.d.ts`, the docs in `docs/`, and
  `CHANGELOG.md` (under *Unreleased*).
- **Lens model changes** in `src/core/math.js` must stay in sync with the WGSL in
  `src/gpu/renderer.js`. The comments mark the mirrored parts.
- **Visual changes:** open the lab (`/lab/`) and a few demos in Chrome and in Safari or
  Firefox (fallback). Describe what you checked in the PR.
- **Size:** keep the bundle small. `npm run build` prints the gzip sizes.

## Releasing (maintainers)

1. Update `version` in `package.json` and `VERSION` in `src/index.js`, and move the
   *Unreleased* notes in `CHANGELOG.md` under the new version.
2. Merge to `main`, then tag: `git tag v0.1.0 && git push origin v0.1.0`.
3. The **Release** workflow runs the checks, publishes to npm with provenance, and creates a
   GitHub Release with the bundles attached. It needs the `NPM_TOKEN` repository secret: an
   npm automation token with publish rights on the `@mohirlab` scope.
