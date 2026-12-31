# API Automation MVP — Project Structure

## Clean File Tree

```
api-automation/
├── README.md                             # Architecture & upgrade path
├── SETUP.md                              # Quick start guide
├── STRUCTURE.md                          # This file
├── package.json                          # Workspace root (npm orchestrator)
├── tsconfig.base.json                    # Shared TypeScript strict config
├── .env.example                          # Environment variable template
├── .gitignore                            # Ignore node_modules, dist, reports, .env, generated JS
│
└── packages/
    └── api-test-core/                    # Shared API test runner
        ├── package.json                  # Dependencies: @playwright/test, ajv, mongodb, swagger-parser
        ├── tsconfig.json                 # Extends tsconfig.base.json
        ├── playwright.config.ts          # Playwright test runner config
        │
        ├── schemas/
        │   └── item-response.schema.json  # JSON Schema for /items responses (Ajv validation)
        │
        ├── src/
        │   ├── cli/
        │   │   └── run-poc.ts             # CLI entry: --env, --suite orchestrator
        │   ├── core/
        │   │   ├── config.ts              # loadPocConfig() – env validation
        │   │   └── schema-validator.ts    # validateItemResponse (Ajv compiled)
        │   ├── sources/
        │   │   └── openapi-live.ts        # fetchLiveOpenApiPaths() – live Swagger fetcher
        │   ├── runner/
        │   │   ├── auth-context.ts        # createAuthedApiContext() – JWT auth + Bearer token
        │   │   └── mongo-readonly.ts      # ReadOnlyMongoClient – db assertion helper
        │   └── types/
        │       └── contracts.ts           # PocEnvConfig, ItemDto TypeScript interfaces
        │
        └── tests/
            ├── smoke/
            │   └── health-auth.spec.ts    # /health, /auth/login, /auth/me
            ├── contract/
            │   └── openapi-drift.spec.ts  # Verifies /openapi.json routes exist
            └── regression/
                └── items-crud.spec.ts     # Full CRUD + schema + DB + negative cases
```

## Running Tests (npm scripts)

| Command | Runs | Purpose |
|---------|------|---------|
| `npm run typecheck` | TypeScript compile check | Catch type errors (no emit) |
| `npm run test:smoke` | smoke suite | Health + auth (< 5 sec) |
| `npm run test:contract` | contract suite | OpenAPI drift detection |
| `npm run test:regression` | regression suite | Full CRUD + negative + DB checks |
| `npm run test:all` | all suites | Complete validation |

**Behind the scenes:** All commands delegate to `src/cli/run-poc.ts --env vercel --suite <name>`, which spawns `npx playwright test --config playwright.config.ts tests/<suite>/`.

## Directory Cleanup Summary

**Removed** (old playground files):
- `tests/` (old smoke/regression specs)
- `utils/` (old fixtures, request-handler)
- `postman-integration/` (manual export staging)
- `playwright.config.ts` (root-level, now under packages/)
- `playwright-report/`, `test-results/` (output dirs)

**Kept** (workspace config):
- `.github/` (CI/CD hooks, attribution scripts)
- `.git/` (version control)
- `README.md` (architecture)
- `.env.example` (template)
- `package.json` + `tsconfig.base.json` (workspace)

## Environment Variables

### `.env` (from `.env.example`)

```env
API_BASE_URL=https://learning-fast-api-zane.vercel.app
API_USERNAME=qa_user
API_PASSWORD=change-me
MONGO_READ_URI=mongodb+srv://<readonly-user>:<password>@<cluster>.mongodb.net/?retryWrites=true&w=majority
MONGO_DB_NAME=api_testing_db
```

**All required** for full test suite. `MONGO_READ_URI` optional (skips DB assertions if unset).

## Test Output

Generated on **first run**:

```
reports/
├── html/                # Playwright HTML report (open index.html)
│   └── index.html
└── results.json         # Machine-readable results for CI/CD
```

Both are `.gitignore`d and auto-cleaned before each run.

## TypeScript Setup

- **Strict mode:** `tsconfig.base.json` enforces `strict: true`
- **No emit:** Compile-only check (`npm run typecheck`), Playwright runs `.ts` directly via `tsx` loader
- **Module resolution:** `NodeNext` for ESM imports with `.js` extensions in source

## Dependencies

### Production (`packages/api-test-core/package.json`)
- `@playwright/test` – API test runner
- `mongodb` – Read-only DB client (no write calls)
- `ajv` + `ajv-formats` – JSON Schema validation at runtime
- `@apidevtools/swagger-parser` – Live OpenAPI spec loader
- `postman-collection` – (future) Postman collection adapter
- `dotenv` – Environment variable loading

### Development
- `typescript` – Type checking
- `tsx` – TypeScript loader for direct `.ts` execution
- `@types/node` – Node.js types

## Upgrade Path: Multi-POD Architecture

When client provides Swagger/Postman specs:

```
pods/
├── <pod-1>/
│   ├── pod.config.json              # owner, Jira project, routes
│   ├── source/
│   │   ├── openapi/                 # pod-owned OpenAPI JSON/YAML
│   │   └── postman/                 # pod-owned Postman collection
│   └── tests/api/                   # pod-specific specs
│       ├── smoke/
│       ├── contract/
│       └── regression/
├── <pod-2>/
│   └── (same structure)
└── ...
```

**No changes needed to `packages/api-test-core`** – it remains the shared runner. Each POD's tests use its own `.env` and config, referenced via `--pod <id>` CLI flag.

---

**Next:** See [SETUP.md](./SETUP.md) for installation and first run, or [README.md](./README.md) for architecture deep-dive.
