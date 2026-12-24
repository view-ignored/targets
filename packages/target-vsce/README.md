# @view-ignored/target-vsce [![version](https://npmx.dev/api/registry/badge/version/@view-ignored/target-vsce)](https://npmx.dev/package/@view-ignored/target-vsce) [![view-ignored](https://npmx.dev/api/registry/badge/version/view-ignored?label=view-ignored)](https://npmx.dev/package/view-ignored)

view-ignored target plugin for Vsce.

## Installation

```bash
bun add @view-ignored/target-vsce view-ignored
```

## Usage

```ts
import { makeVsce } from "@view-ignored/target-vsce"
import { scan } from "view-ignored"

const ctx = await scan({ target: makeVsce() })
```

## License

MIT License. See [LICENSE.txt](LICENSE.txt) for details.
