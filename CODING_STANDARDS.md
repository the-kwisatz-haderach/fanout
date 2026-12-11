# Coding standards

## Code

- Write **self-documenting** code: names and types carry the meaning. Comment only what the code can't say, such as a non-obvious _why_, a workaround or a gotcha.

## React (`web`)

- Put **self-contained** components in `packages/web/components/`. A component is self-contained when any page can render it from props alone: it needs nothing from its caller beyond props. A pure component qualifies as it is; one that loads its own data or reads URL state qualifies when it also places its own `<Suspense>` boundary. Components that serve a single route stay next to that route under `app/`.
- Put reusable custom hooks in `packages/web/hooks/`. Hooks that serve a single route stay next to that route under `app/`.
- Keep a component's file for the component. Move the plain functions it uses into a `helpers.ts` beside it, so `TopSearch/TopSearch.tsx` imports from `TopSearch/helpers.ts`. A helper that more than one component needs moves up to `lib/`, or to `shared` if `api` needs it too.
- Next's reserved files (`page.tsx`, `layout.tsx`, `route.ts`, `proxy.ts`, …) keep the names Next requires.

## Dependencies

- Declare dependency versions shared by more than one package in the `catalog` in `pnpm-workspace.yaml`, and reference them with `catalog:`.

## Lint

- Spell lint disable comments `eslint-disable`, not `oxlint-disable`. Oxlint honours both, but only `eslint-disable` is checked by `require-description`, which wants a reason after `--`: `// eslint-disable-next-line no-debugger -- why`.
