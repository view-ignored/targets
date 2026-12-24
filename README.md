# view-ignored targets

[![coverage](https://codecov.io/gh/view-ignored/targets/graph/badge.svg)](https://codecov.io/gh/view-ignored/targets)

Bun monorepo for the view-ignored target plugin packages.

## Packages

- [`@view-ignored/target-bun`](packages/target-bun) — Bun target
- [`@view-ignored/target-deno`](packages/target-deno) — Deno target
- [`@view-ignored/target-git`](packages/target-git) — Git target
- [`@view-ignored/target-jsr`](packages/target-jsr) — JSR target
- [`@view-ignored/target-npm`](packages/target-npm) — NPM target
- [`@view-ignored/target-vsce`](packages/target-vsce) — VS Code extension CLI target
- [`@view-ignored/target-yarn`](packages/target-yarn) — Yarn target
- [`@view-ignored/target-yarn-classic`](packages/target-yarn-classic) — Yarn Classic target

## Benchmarks

Benchmarks live in [`benchmarks/`](benchmarks) and run with:

```sh
cd benchmarks
bun scripts/bench.js
```

## Development

```sh
bun install
bun run check
bun run test
```

## License

MIT License. See [LICENSE.txt](LICENSE.txt) for details.
