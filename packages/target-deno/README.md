# @view-ignored/target-deno [![version](https://npmx.dev/api/registry/badge/version/@view-ignored/target-deno)](https://npmx.dev/package/@view-ignored/target-deno) [![view-ignored](https://npmx.dev/api/registry/badge/version/view-ignored?label=view-ignored)](https://npmx.dev/package/view-ignored)

view-ignored target plugin for Deno.

## Installation

```bash
bun add @view-ignored/target-deno view-ignored
```

## Usage

```ts
import { makeDeno } from "@view-ignored/target-deno"
import { scan } from "view-ignored"

const ctx = await scan({ target: makeDeno() })
```

## License

MIT License. See [LICENSE.txt](LICENSE.txt) for details.
