# FrameDAG Contracts

Proto contracts live in the standalone [`framedag-contracts`](../framedag-contracts) repository.

This repository consumes them through CMake:

```bash
cmake -DFRAMEDAG_CONTRACTS_ROOT=/path/to/framedag-contracts ...
```

By default it looks for the sibling checkout at `../framedag-contracts`.
