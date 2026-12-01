# fanout

Fanout allows users to browse concerts based on their location, preferred genres and artists. They can connect with other users with similar interestes.

## Packages

pnpm + Turborepo monorepo. Every package lives under `packages/` and is scoped `@fanout/*`.

- `web`: the frontend.
- `api`: the backend.
- `shared`: the home for any module both `web` and `api` need (types, schemas, pure logic). `web` and `api` depend on `shared`, and never on each other.
- `eslint-config`, `typescript-config`: tooling presets that every other package extends.

## Conventions

- Run tasks from the root so Turborepo orchestrates them across packages; root `package.json` lists the tasks.
- Declare dependency versions shared by more than one package in the `catalog` in `pnpm-workspace.yaml`, and reference them with `catalog:`.
- Write **self-documenting** code: names and types carry the meaning. Comment only what the code can't say, such as a non-obvious _why_, a workaround or a gotcha.

## Agent skills

### Issue tracker

Issues live in GitHub Issues on `the-kwisatz-haderach/fanout`, used through the `gh` CLI. See `docs/agents/issue-tracker.md`.

### Triage labels

Default labels: `needs-triage`, `needs-info`, `ready-for-agent`, `ready-for-human`, `wontfix`. See `docs/agents/triage-labels.md`.

### Domain docs

Single-context: one root `GLOSSARY.md` and `docs/adr/`, covering every package. See `docs/agents/domain.md`.
