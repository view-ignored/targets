# @view-ignored/target-bun [![version](https://npmx.dev/api/registry/badge/version/@view-ignored/target-bun)](https://npmx.dev/package/@view-ignored/target-bun) [![view-ignored](https://npmx.dev/api/registry/badge/version/view-ignored?label=view-ignored)](https://npmx.dev/package/view-ignored)

view-ignored target plugin for Bun.

## Installation

```bash
bun add @view-ignored/target-bun view-ignored
```

## Usage

```ts
import { makeBun } from "@view-ignored/target-bun"
import { scan } from "view-ignored"

const ctx = await scan({ target: makeBun() })
```

## License

MIT License. See [LICENSE.txt](LICENSE.txt) for details.
