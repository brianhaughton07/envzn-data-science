# envzn-data-science

The data-science modules for [Envzn](https://envzn-lang.org), the readable systems language:
numerical computing, statistics and machine learning, written in Envzn.

> **Envzn is version 0.8 — a beta.** These modules are published so the work can be read and
> built, not because the language is finished. Expect rough edges, expect things to move, and
> please do not build anything you care about on them yet.

## What is here

| Module | What it is | Depends on |
|---|---|---|
| `AdvancedMath/` | Numerical computing — Envzn's NumPy/SciPy: linear algebra, decompositions, special functions | BLAS/LAPACK |
| `stats/` | Probability distributions and statistical tests — Envzn's scipy.stats | `AdvancedMath` |
| `mlearn/` | Models, diagnostics and preprocessing — Envzn's scikit-learn | `AdvancedMath`, `stats` |

`stats` and `mlearn` are pure Envzn; `AdvancedMath` is the one module that calls out to a
system library.

## What you need first

The language itself: download and install it as [envzn-lang.org](https://envzn-lang.org/#get-started)
describes. Every module here builds against that installed toolchain, which it finds through
`ENVZN_ROOT`; none of them carries a compiler of its own.

And BLAS/LAPACK, for `AdvancedMath`: on macOS it is the Accelerate framework, which ships with
the OS; on Linux, `apt install libopenblas-dev`.

## Build it

```sh
curl -fsSL https://envzn-lang.org/download/data-science -o envzn-data-science.tar.gz
tar xzf envzn-data-science.tar.gz && mv envzn-data-science-* envzn-data-science
cd envzn-data-science
epm build data-science
```

Rename the folder as shown, without its version, so the `path` your own modules use to reach
these survives an update: `epm add <module> --path ../envzn-data-science/<module>`.

`epm` reads `data-science-workspace.json`, works out the build order from each module's dependencies,
and compiles everything locally, the same way cargo or Go builds a dependency from source.

## Documentation

The reference for every module here ships with it: open `docs/html/index.html` in a browser,
with no network needed. The same pages are on [envzn-lang.org](https://envzn-lang.org/domains.html),
and chapter 6 of the [User Guide](https://envzn-lang.org/guide.html#6-domain-libraries) covers
using a domain library from your own modules.

## A note on how this repository is maintained

**This repository is a derived view.** Everything is authored, built and tested in a single
private tree and promoted here as a unit, together with the language it is built against. A
file edited here would be overwritten by the next promote, so **pull requests are off, and
issues live on envzn-language**, the one tracker for every Envzn repository: report anything
about this one [there](https://github.com/brianhaughton07/envzn-language/issues), as the
[CONTRIBUTING guide](https://github.com/brianhaughton07/envzn-language/blob/main/CONTRIBUTING.md)
describes.

## Licence

MIT. See [LICENSE](LICENSE).

Copyright © 2026 The Data Science Group, LLC.
