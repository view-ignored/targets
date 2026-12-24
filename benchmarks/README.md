# `view-ignored` / benchmarks

### Node

<!-- BENCH_NODE_START -->

<details>
<summary>Git target benchmark</summary>

![Speed comparison: Git target benchmark](./charts/node-git-target.svg)

```txt
$ node --expose-gc benchmarks/target_git.js

Git target benchmark
clk: ~3.09 GHz
cpu: AMD EPYC 7763 64-Core Processor
runtime: node 26.15.0 (x64-linux)

Memory Usage:
  'view-ignored'.scan(Git)                    Avg: 207.15 kb  Range: 9.29 kb … 1.43 mb
  'view-ignored'.browserScan(Git)             Avg: 205.05 kb  Range: 52.30 kb … 1.65 mb
  'view-ignored'.scan(Git, inverted)          Avg: 938.25 kb  Range: 95.08 kb … 2.30 mb
  'view-ignored'.browserScan(Git, inverted)   Avg: 917.26 kb  Range: 22.29 kb … 2.14 mb
  'ignore-walk'.walk(.gitignore)              Avg: 8.56 mb    Range: 8.49 mb … 10.09 mb

                                          ┌                                            ┐
                 'view-ignored'.scan(Git) ┤ 868.19 µs
          'view-ignored'.browserScan(Git) ┤ 899.97 µs
       'view-ignored'.scan(Git, inverted) ┤■■■■■■ 2.28 ms
'view-ignored'.browserScan(Git, inverted) ┤■■■■■ 2.17 ms
           'ignore-walk'.walk(.gitignore) ┤■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■ 9.51 ms
                                          └                                            ┘

summary
  'view-ignored'.scan(Git)
   1.04x faster than 'view-ignored'.browserScan(Git)
   2.49x faster than 'view-ignored'.browserScan(Git, inverted)
   2.62x faster than 'view-ignored'.scan(Git, inverted)
   10.96x faster than 'ignore-walk'.walk(.gitignore)
```

</details>

<details>
<summary>Git Init benchmark</summary>

```txt
$ node --expose-gc benchmarks/target_git_init.js

Git Init benchmark
clk: ~3.07 GHz
cpu: AMD EPYC 7763 64-Core Processor
runtime: node 26.15.0 (x64-linux)

Memory Usage:
  'view-ignored'.Git.init   Avg: 55.20 kb   Range: 120.00 b … 1.05 mb

                             ┌                                            ┐
     'view-ignored'.Git.init ┤ 342.27 µs
                             └                                            ┘
```

</details>

<details>
<summary>NPM target benchmark</summary>

![Speed comparison: NPM target benchmark (1)](./charts/node-npm-target-1.svg)

![Speed comparison: NPM target benchmark (2)](./charts/node-npm-target-2.svg)

```txt
$ node --expose-gc benchmarks/target_npm.js

NPM target benchmark
clk: ~3.09 GHz
cpu: AMD EPYC 7763 64-Core Processor
runtime: node 26.15.0 (x64-linux)

Memory Usage:
  'view-ignored'.scan(NPM)                     Avg: 390.58 kb  Range: 1.70 kb … 1.51 mb
  'view-ignored'.browserScan(NPM)              Avg: 377.76 kb  Range: 27.52 kb … 1.45 mb
  'view-ignored'.scan(NPM, inverted)           Avg: 359.68 kb  Range: 21.00 kb … 1.56 mb
  'view-ignored'.browserScan(NPM, inverted)    Avg: 363.90 kb  Range: 25.11 kb … 1.41 mb
  'npm-packlist'(preparedArbTree)              Avg: 20.67 mb   Range: 2.58 mb … 22.78 mb
  'ignore-walk'.walk(.gitignore, .npmignore)   Avg: 8.53 mb    Range: 8.18 mb … 8.63 mb
  'view-ignored'.resolveForPack                Avg: 13.91 kb   Range: 4.91 kb … 272.16 kb
  'npmcli/arborist'.loadActual()               Avg: 10.98 mb   Range: 8.17 mb … 32.31 mb

                                           ┌                                            ┐
                  'view-ignored'.scan(NPM) ┤ 1.33 ms
           'view-ignored'.browserScan(NPM) ┤ 1.24 ms
        'view-ignored'.scan(NPM, inverted) ┤ 1.20 ms
 'view-ignored'.browserScan(NPM, inverted) ┤ 1.18 ms
           'npm-packlist'(preparedArbTree) ┤■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■ 20.46 ms
'ignore-walk'.walk(.gitignore, .npmignore) ┤■■■■■■■■■■■■■■ 9.18 ms
                                           └                                            ┘
                                           ┌                                            ┐
             'view-ignored'.resolveForPack ┤ 71.92 µs
            'npmcli/arborist'.loadActual() ┤■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■ 440.95 ms
                                           └                                            ┘

summary
  'view-ignored'.browserScan(NPM, inverted)
   1.02x faster than 'view-ignored'.scan(NPM, inverted)
   1.05x faster than 'view-ignored'.browserScan(NPM)
   1.13x faster than 'view-ignored'.scan(NPM)
   7.81x faster than 'ignore-walk'.walk(.gitignore, .npmignore)
   17.4x faster than 'npm-packlist'(preparedArbTree)
summary
  'view-ignored'.resolveForPack
   6131.51x faster than 'npmcli/arborist'.loadActual()
```

</details>

<details>
<summary>NPM Init benchmark</summary>

```txt
$ node --expose-gc benchmarks/target_npm_init.js

NPM Init benchmark
clk: ~3.07 GHz
cpu: AMD EPYC 7763 64-Core Processor
runtime: node 26.15.0 (x64-linux)

Memory Usage:
  'view-ignored'.NPM.init   Avg: 97.10 kb   Range: 2.45 kb … 964.25 kb

                             ┌                                            ┐
     'view-ignored'.NPM.init ┤ 217.16 µs
                             └                                            ┘
```

</details>

<!-- BENCH_NODE_END -->

#### Low-end

<!-- BENCH_NODE_LOW_START -->

<details>
<summary>Git target benchmark</summary>

![Speed comparison: Git target benchmark](./charts/node-low-end-git-target.svg)

```txt
$ node --expose-gc benchmarks/target_git.js

Git target benchmark
clk: ~1.96 GHz
cpu: Intel(R) Pentium(R) Silver N6000 @ 1.10GHz
runtime: node 26.15.0 (x64-win32)

Memory Usage:
  'view-ignored'.scan(Git)                    Avg: 226.15 kb  Range: 77.84 kb … 1.26 mb
  'view-ignored'.browserScan(Git)             Avg: 227.65 kb  Range: 106.48 kb … 1.34 mb
  'view-ignored'.scan(Git, inverted)          Avg: 965.56 kb  Range: 300.60 kb … 2.41 mb
  'view-ignored'.browserScan(Git, inverted)   Avg: 962.32 kb  Range: 172.43 kb … 2.32 mb
  'ignore-walk'.walk(.gitignore)              Avg: 18.63 mb   Range: 15.64 mb … 21.06 mb

                                          ┌                                            ┐
                 'view-ignored'.scan(Git) ┤ 2.21 ms
          'view-ignored'.browserScan(Git) ┤ 1.99 ms
       'view-ignored'.scan(Git, inverted) ┤ 4.83 ms
'view-ignored'.browserScan(Git, inverted) ┤ 4.82 ms
           'ignore-walk'.walk(.gitignore) ┤■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■ 1.15 s
                                          └                                            ┘

summary
  'view-ignored'.browserScan(Git)
   1.11x faster than 'view-ignored'.scan(Git)
   2.42x faster than 'view-ignored'.browserScan(Git, inverted)
   2.43x faster than 'view-ignored'.scan(Git, inverted)
   579.02x faster than 'ignore-walk'.walk(.gitignore)
```

</details>

<details>
<summary>NPM target benchmark</summary>

![Speed comparison: NPM target benchmark (1)](./charts/node-low-end-npm-target-1.svg)

![Speed comparison: NPM target benchmark (2)](./charts/node-low-end-npm-target-2.svg)

```txt
$ node --expose-gc benchmarks/target_npm.js

NPM target benchmark
clk: ~1.81 GHz
cpu: Intel(R) Pentium(R) Silver N6000 @ 1.10GHz
runtime: node 26.15.0 (x64-win32)

Memory Usage:
  'view-ignored'.scan(NPM)                     Avg: 440.57 kb  Range: 34.59 kb … 1.55 mb
  'view-ignored'.browserScan(NPM)              Avg: 382.88 kb  Range: 40.80 kb … 1.84 mb
  'view-ignored'.scan(NPM, inverted)           Avg: 425.63 kb  Range: 70.63 kb … 1.79 mb
  'view-ignored'.browserScan(NPM, inverted)    Avg: 400.06 kb  Range: 349.23 kb … 1.49 mb
  'npm-packlist'(preparedArbTree)              Avg: 1.07 mb    Range: 48.57 kb … 4.00 mb
  'ignore-walk'.walk(.gitignore, .npmignore)   Avg: 19.13 mb   Range: 15.10 mb … 23.31 mb
  'view-ignored'.resolveForPack                Avg: 14.24 kb   Range: 13.31 kb … 160.30 kb
  'npmcli/arborist'.loadActual()               Avg: 10.31 mb   Range: 7.21 mb … 32.62 mb

                                           ┌                                            ┐
                  'view-ignored'.scan(NPM) ┤ 3.92 ms
           'view-ignored'.browserScan(NPM) ┤ 3.74 ms
        'view-ignored'.scan(NPM, inverted) ┤ 3.61 ms
 'view-ignored'.browserScan(NPM, inverted) ┤ 3.68 ms
           'npm-packlist'(preparedArbTree) ┤■■ 66.45 ms
'ignore-walk'.walk(.gitignore, .npmignore) ┤■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■ 1.42 s
                                           └                                            ┘
                                           ┌                                            ┐
             'view-ignored'.resolveForPack ┤ 308.13 µs
            'npmcli/arborist'.loadActual() ┤■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■ 1.26 s
                                           └                                            ┘

summary
  'view-ignored'.scan(NPM, inverted)
   1.02x faster than 'view-ignored'.browserScan(NPM, inverted)
   1.03x faster than 'view-ignored'.browserScan(NPM)
   1.09x faster than 'view-ignored'.scan(NPM)
   18.4x faster than 'npm-packlist'(preparedArbTree)
   392.8x faster than 'ignore-walk'.walk(.gitignore, .npmignore)
summary
  'view-ignored'.resolveForPack
   4100.92x faster than 'npmcli/arborist'.loadActual()
```

</details>

<!-- BENCH_NODE_LOW_END -->

### Bun

<!-- BENCH_BUN_START -->

<details>
<summary>Git target benchmark</summary>

![Speed comparison: Git target benchmark](./charts/bun-git-target.svg)

```txt
$ bun run --expose-gc benchmarks/target_git.js

Git target benchmark
clk: ~3.09 GHz
cpu: AMD EPYC 7763 64-Core Processor
runtime: bun 1.5.0 (x64-linux)

Memory Usage:
  'view-ignored'.scan(Git)                    Avg: 36.02 kb   Range: 0.00 b … 1.38 mb
  'view-ignored'.browserScan(Git)             Avg: 13.52 kb   Range: 0.00 b … 640.00 kb
  'view-ignored'.scan(Git, inverted)          Avg: 62.43 kb   Range: 0.00 b … 1.25 mb
  'view-ignored'.browserScan(Git, inverted)   Avg: 49.68 kb   Range: 0.00 b … 1.00 mb
  'ignore-walk'.walk(.gitignore)              Avg: 293.16 kb  Range: 0.00 b … 5.75 mb

                                          ┌                                            ┐
                 'view-ignored'.scan(Git) ┤ 665.78 µs
          'view-ignored'.browserScan(Git) ┤ 619.45 µs
       'view-ignored'.scan(Git, inverted) ┤■■■■■ 1.54 ms
'view-ignored'.browserScan(Git, inverted) ┤■■■■ 1.52 ms
           'ignore-walk'.walk(.gitignore) ┤■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■ 7.51 ms
                                          └                                            ┘

summary
  'view-ignored'.browserScan(Git)
   1.07x faster than 'view-ignored'.scan(Git)
   2.45x faster than 'view-ignored'.browserScan(Git, inverted)
   2.48x faster than 'view-ignored'.scan(Git, inverted)
   12.12x faster than 'ignore-walk'.walk(.gitignore)
```

</details>

<details>
<summary>Git Init benchmark</summary>

```txt
$ bun run --expose-gc benchmarks/target_git_init.js

Git Init benchmark
clk: ~3.10 GHz
cpu: AMD EPYC 7763 64-Core Processor
runtime: bun 1.5.0 (x64-linux)

Memory Usage:
  'view-ignored'.Git.init   Avg: 12.29 kb   Range: 0.00 b … 512.00 kb

                             ┌                                            ┐
     'view-ignored'.Git.init ┤ 279.18 µs
                             └                                            ┘
```

</details>

<details>
<summary>NPM target benchmark</summary>

![Speed comparison: NPM target benchmark (1)](./charts/bun-npm-target-1.svg)

![Speed comparison: NPM target benchmark (2)](./charts/bun-npm-target-2.svg)

```txt
$ bun run --expose-gc benchmarks/target_npm.js

NPM target benchmark
clk: ~3.09 GHz
cpu: AMD EPYC 7763 64-Core Processor
runtime: bun 1.5.0 (x64-linux)

Memory Usage:
  'view-ignored'.scan(NPM)                     Avg: 59.76 kb   Range: 0.00 b … 896.00 kb
  'view-ignored'.browserScan(NPM)              Avg: 30.71 kb   Range: 0.00 b … 768.00 kb
  'view-ignored'.scan(NPM, inverted)           Avg: 23.77 kb   Range: 0.00 b … 640.00 kb
  'view-ignored'.browserScan(NPM, inverted)    Avg: 26.01 kb   Range: 0.00 b … 768.00 kb
  'npm-packlist'(preparedArbTree)              Avg: 823.79 kb  Range: 0.00 b … 14.00 mb
  'ignore-walk'.walk(.gitignore, .npmignore)   Avg: 360.35 kb  Range: 0.00 b … 5.50 mb
  'view-ignored'.resolveForPack                Avg: 2.74 kb    Range: 0.00 b … 384.00 kb
  'npmcli/arborist'.loadActual()               Avg: 9.32 mb    Range: 228.00 kb … 16.50 mb

                                           ┌                                            ┐
                  'view-ignored'.scan(NPM) ┤ 913.23 µs
           'view-ignored'.browserScan(NPM) ┤ 826.53 µs
        'view-ignored'.scan(NPM, inverted) ┤ 835.80 µs
 'view-ignored'.browserScan(NPM, inverted) ┤ 839.53 µs
           'npm-packlist'(preparedArbTree) ┤■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■ 17.78 ms
'ignore-walk'.walk(.gitignore, .npmignore) ┤■■■■■■■■■■■■■■ 7.64 ms
                                           └                                            ┘
                                           ┌                                            ┐
             'view-ignored'.resolveForPack ┤ 59.26 µs
            'npmcli/arborist'.loadActual() ┤■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■ 256.07 ms
                                           └                                            ┘

summary
  'view-ignored'.browserScan(NPM)
   1.01x faster than 'view-ignored'.scan(NPM, inverted)
   1.02x faster than 'view-ignored'.browserScan(NPM, inverted)
   1.1x faster than 'view-ignored'.scan(NPM)
   9.24x faster than 'ignore-walk'.walk(.gitignore, .npmignore)
   21.51x faster than 'npm-packlist'(preparedArbTree)
summary
  'view-ignored'.resolveForPack
   4321.22x faster than 'npmcli/arborist'.loadActual()
```

</details>

<details>
<summary>NPM Init benchmark</summary>

```txt
$ bun run --expose-gc benchmarks/target_npm_init.js

NPM Init benchmark
clk: ~3.10 GHz
cpu: AMD EPYC 7763 64-Core Processor
runtime: bun 1.5.0 (x64-linux)

Memory Usage:
  'view-ignored'.NPM.init   Avg: 8.34 kb    Range: 0.00 b … 640.00 kb

                             ┌                                            ┐
     'view-ignored'.NPM.init ┤ 153.67 µs
                             └                                            ┘
```

</details>

<!-- BENCH_BUN_END -->

#### Low-end

<!-- BENCH_BUN_LOW_START -->

<details>
<summary>Git target benchmark</summary>

![Speed comparison: Git target benchmark](./charts/bun-low-end-git-target.svg)

```txt
$ bun run --expose-gc benchmarks/target_git.js

Git target benchmark
clk: ~0.92 GHz
cpu: Intel(R) Pentium(R) Silver N6000 @ 1.10GHz
runtime: bun 1.4.5 (x64-win32)

Memory Usage:
  'view-ignored'.scan(Git)                    Avg: 102.81 kb  Range: 0.00 b … 1.11 mb
  'view-ignored'.browserScan(Git)             Avg: 43.58 kb   Range: 0.00 b … 380.00 kb
  'view-ignored'.scan(Git, inverted)          Avg: 171.23 kb  Range: 0.00 b … 1.35 mb
  'view-ignored'.browserScan(Git, inverted)   Avg: 159.54 kb  Range: 0.00 b … 888.00 kb
  'ignore-walk'.walk(.gitignore)              Avg: 4.67 mb    Range: 1.13 mb … 9.60 mb

                                          ┌                                            ┐
                 'view-ignored'.scan(Git) ┤ 2.49 ms
          'view-ignored'.browserScan(Git) ┤ 2.23 ms
       'view-ignored'.scan(Git, inverted) ┤ 5.13 ms
'view-ignored'.browserScan(Git, inverted) ┤ 4.95 ms
           'ignore-walk'.walk(.gitignore) ┤■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■ 1.40 s
                                          └                                            ┘

summary
  'view-ignored'.browserScan(Git)
   1.12x faster than 'view-ignored'.scan(Git)
   2.22x faster than 'view-ignored'.browserScan(Git, inverted)
   2.3x faster than 'view-ignored'.scan(Git, inverted)
   629.06x faster than 'ignore-walk'.walk(.gitignore)
```

</details>

<details>
<summary>NPM target benchmark</summary>

![Speed comparison: NPM target benchmark (1)](./charts/bun-low-end-npm-target-1.svg)

![Speed comparison: NPM target benchmark (2)](./charts/bun-low-end-npm-target-2.svg)

```txt
$ bun run --expose-gc benchmarks/target_npm.js

NPM target benchmark
clk: ~0.66 GHz
cpu: Intel(R) Pentium(R) Silver N6000 @ 1.10GHz
runtime: bun 1.4.5 (x64-win32)

Memory Usage:
  'view-ignored'.scan(NPM)                     Avg: 187.23 kb  Range: 0.00 b … 1.75 mb
  'view-ignored'.browserScan(NPM)              Avg: 152.84 kb  Range: 0.00 b … 900.00 kb
  'view-ignored'.scan(NPM, inverted)           Avg: 114.48 kb  Range: 0.00 b … 464.00 kb
  'view-ignored'.browserScan(NPM, inverted)    Avg: 164.22 kb  Range: 0.00 b … 708.00 kb
  'npm-packlist'(preparedArbTree)              Avg: 3.48 mb    Range: 144.00 kb … 16.44 mb
  'ignore-walk'.walk(.gitignore, .npmignore)   Avg: 8.97 mb    Range: 4.65 mb … 24.10 mb
  'view-ignored'.resolveForPack                Avg: 12.61 kb   Range: 0.00 b … 264.00 kb
  'npmcli/arborist'.loadActual()               Avg: 9.84 mb    Range: 3.45 mb … 14.72 mb

                                           ┌                                            ┐
                  'view-ignored'.scan(NPM) ┤ 4.96 ms
           'view-ignored'.browserScan(NPM) ┤ 4.60 ms
        'view-ignored'.scan(NPM, inverted) ┤ 4.24 ms
 'view-ignored'.browserScan(NPM, inverted) ┤ 4.43 ms
           'npm-packlist'(preparedArbTree) ┤■■ 81.17 ms
'ignore-walk'.walk(.gitignore, .npmignore) ┤■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■ 1.66 s
                                           └                                            ┘
                                           ┌                                            ┐
             'view-ignored'.resolveForPack ┤ 299.83 µs
            'npmcli/arborist'.loadActual() ┤■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■ 3.56 s
                                           └                                            ┘

summary
  'view-ignored'.scan(NPM, inverted)
   1.04x faster than 'view-ignored'.browserScan(NPM, inverted)
   1.09x faster than 'view-ignored'.browserScan(NPM)
   1.17x faster than 'view-ignored'.scan(NPM)
   19.14x faster than 'npm-packlist'(preparedArbTree)
   390.38x faster than 'ignore-walk'.walk(.gitignore, .npmignore)
summary
  'view-ignored'.resolveForPack
   11871.97x faster than 'npmcli/arborist'.loadActual()
```

</details>

<!-- BENCH_BUN_LOW_END -->
