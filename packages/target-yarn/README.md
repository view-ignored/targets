# @view-ignored/target-yarn [![version](https://npmx.dev/api/registry/badge/version/@view-ignored/target-yarn)](https://npmx.dev/package/@view-ignored/target-yarn) [![view-ignored](https://npmx.dev/api/registry/badge/version/view-ignored?label=view-ignored)](https://npmx.dev/package/view-ignored)

view-ignored target plugin for Yarn.

## Installation

```bash
bun add @view-ignored/target-yarn view-ignored
```

## Usage

```ts
import { makeYarn } from "@view-ignored/target-yarn"
import { scan } from "view-ignored"

const ctx = await scan({ target: makeYarn() })
```

## License

MIT License. See [LICENSE.txt](LICENSE.txt) for details.
