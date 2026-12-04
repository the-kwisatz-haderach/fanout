# fanout

Fanout allows users to browse concerts based on their location, preferred genres and artists. They can connect with other users with similar interests.

## Packages

pnpm + Turborepo monorepo. Every package lives under `packages/` and is scoped `@fanout/*`.

- `web`: the frontend.
- `api`: the backend.
- `shared`: the home for any module both `web` and `api` need (types, schemas, pure logic). `web` and `api` depend on `shared`, and never on each other.
- `oxlint-config`, `typescript-config`: tooling presets that every other package extends.

## Conventions

- Run tasks from the root so Turborepo orchestrates them across packages; root `package.json` lists the tasks.
- Coding standards live in `CODING_STANDARDS.md`. Read it before writing or reviewing code, or adding or bumping a dependency.

## Checks

Run from the root. Every command must pass before work is done.

```bash
export API_URL=http://localhost:3001   # web's next.config.ts refuses to load without it; nothing is fetched
pnpm lint
pnpm typecheck
pnpm test
```

`pnpm test:mutation` runs mutation testing (Stryker) and fails when a package's mutation score drops below its threshold. It's optional locally and enforced in CI; run it when you add or change tests. The api's run needs Docker.

## Agent skills

### Issue tracker

Issues live in GitHub Issues on `the-kwisatz-haderach/fanout`, used through the `gh` CLI. See `docs/agents/issue-tracker.md`.

### Triage labels

Before proposing or applying a label, read `docs/agents/triage-labels.md`: this tracker uses `agent:*` labels, and issues filed after grilling get none.

### Domain docs

Single-context: one root `GLOSSARY.md` and `docs/adr/`, covering every package. See `docs/agents/domain.md`.
