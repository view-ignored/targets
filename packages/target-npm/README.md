# @view-ignored/target-npm [![version](https://npmx.dev/api/registry/badge/version/@view-ignored/target-npm)](https://npmx.dev/package/@view-ignored/target-npm) [![view-ignored](https://npmx.dev/api/registry/badge/version/view-ignored?label=view-ignored)](https://npmx.dev/package/view-ignored)

[![npm-packlist-tests](https://img.shields.io/badge/npm--packlist-68%2F68-blue)](https://github.com/view-ignored/targets/tree/main/packages/target-npm/src/test-npm-packlist/)

view-ignored target plugin for Npm.

## Installation

```bash
bun add @view-ignored/target-npm view-ignored
```

## Usage

```ts
import { makeNpm } from "@view-ignored/target-npm"
import { scan } from "view-ignored"

const ctx = await scan({ target: makeNpm() })
```

## License

MIT License. See [LICENSE.txt](LICENSE.txt) for details.
