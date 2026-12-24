# @view-ignored/target-jsr [![version](https://npmx.dev/api/registry/badge/version/@view-ignored/target-jsr)](https://npmx.dev/package/@view-ignored/target-jsr) [![view-ignored](https://npmx.dev/api/registry/badge/version/view-ignored?label=view-ignored)](https://npmx.dev/package/view-ignored)

view-ignored target plugin for Jsr.

## Installation

```bash
bun add @view-ignored/target-jsr view-ignored
```

## Usage

```ts
import { makeJsr } from "@view-ignored/target-jsr"
import { scan } from "view-ignored"

const ctx = await scan({ target: makeJsr() })
```

## License

MIT License. See [LICENSE.txt](LICENSE.txt) for details.
