# @view-ignored/target-git [![version](https://npmx.dev/api/registry/badge/version/@view-ignored/target-git)](https://npmx.dev/package/@view-ignored/target-git) [![view-ignored](https://npmx.dev/api/registry/badge/version/view-ignored?label=view-ignored)](https://npmx.dev/package/view-ignored)

[![wildmatch-tests](https://img.shields.io/badge/wildmatch-346%2F346-blue)](https://github.com/view-ignored/targets/tree/main/packages/target-git/src/test-wildmatch/git-wildmatch.test.ts)
[![node-ignore-tests](https://img.shields.io/badge/node--ignore-70%2F84-blue)](https://github.com/view-ignored/targets/tree/main/packages/target-git/src/test-wildmatch/node-ignore.test.ts)

view-ignored target plugin for Git.

## Installation

```bash
bun add @view-ignored/target-git view-ignored
```

## Usage

```ts
import { makeGit } from "@view-ignored/target-git"
import { scan } from "view-ignored"

const ctx = await scan({ target: makeGit() })
```

## License

MIT License. See [LICENSE.txt](LICENSE.txt) for details.
