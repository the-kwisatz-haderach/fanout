# Coding standards

## Code

- Write **self-documenting** code: names and types carry the meaning. Comment only what the code can't say, such as a non-obvious _why_, a workaround or a gotcha.

## Dependencies

- Declare dependency versions shared by more than one package in the `catalog` in `pnpm-workspace.yaml`, and reference them with `catalog:`.

## Lint

- Spell lint disable comments `eslint-disable`, not `oxlint-disable`. Oxlint honours both, but only `eslint-disable` is checked by `require-description`, which wants a reason after `--`: `// eslint-disable-next-line no-debugger -- why`.
