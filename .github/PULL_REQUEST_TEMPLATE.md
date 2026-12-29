## Summary

<!-- Describe what this PR changes and why. Link related issues (e.g., Closes #123). -->

## Checklist

- [ ] No Boost dependency added (`./scripts/check_no_boost.sh`)
- [ ] No Node.js artifacts added under `source/`
- [ ] `libframedag_rtc_adapter.so` still exports strictly 2 `T` symbols
- [ ] Relevant CTest suites (media core + `edge/tests/`) pass locally
- [ ] `./scripts/package-notices.sh --check` passes and upstream OWT attribution is preserved
