# @view-ignored/target-yarn-classic [![version](https://npmx.dev/api/registry/badge/version/@view-ignored/target-yarn-classic)](https://npmx.dev/package/@view-ignored/target-yarn-classic) [![view-ignored](https://npmx.dev/api/registry/badge/version/view-ignored?label=view-ignored)](https://npmx.dev/package/view-ignored)

view-ignored target plugin for YarnClassic.

## Installation

```bash
bun add @view-ignored/target-yarn-classic view-ignored
```

## Usage

```ts
import { makeYarnClassic } from "@view-ignored/target-yarn-classic"
import { scan } from "view-ignored"

const ctx = await scan({ target: makeYarnClassic() })
```

## License

MIT License. See [LICENSE.txt](LICENSE.txt) for details.
