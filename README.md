# API Automation MVP

Isolated API test automation framework for the FastAPI MongoDB REST API deployed on Vercel.

**Test your FastAPI endpoints** (`https://learning-fast-api-zane.vercel.app`) with:
- Playwright `APIRequestContext` for all CRUD operations
- Runtime JSON Schema validation (Ajv + JSON Schema)
- Read-only MongoDB verification for data parity checks
- Live OpenAPI contract checking against `/openapi.json`

## Setup

1. **Install dependencies**
   ```bash
   npm install
   npx playwright install
   ```

2. **Configure environment** (copy and fill in `.env`)
   ```bash
   cp .env.example .env
   ```
   Required:
   - `API_BASE_URL` – base API URL (defaults to Vercel deployment)
   - `API_USERNAME` – test user (e.g., `qa_user`)
   - `API_PASSWORD` – test password
   
   Optional (for MongoDB verification):
   - `MONGO_READ_URI` – read-only MongoDB connection (SRV format)
   - `MONGO_DB_NAME` – database name (defaults to `api_testing_db`)

3. **Run tests**
   ```bash
   npm run test:smoke      # Health and auth checks
   npm run test:contract   # OpenAPI drift detection
   npm run test:regression # Full CRUD + negative cases + DB parity
   npm run test:all        # All suites
   ```

## Project Structure

```
api-automation/
├── packages/api-test-core/      # Shared API test runner
│   ├── src/
│   │   ├── cli/                 # run-poc.ts (--env, --suite orchestrator)
│   │   ├── core/                # config & schema validation (Ajv)
│   │   ├── sources/             # OpenAPI/Swagger live fetcher
│   │   ├── runner/              # Auth context & read-only Mongo client
│   │   └── types/               # TypeScript contracts
│   ├── tests/
│   │   ├── smoke/               # health, auth
│   │   ├── contract/            # OpenAPI drift
│   │   └── regression/          # CRUD + negative + DB checks
│   └── schemas/                 # JSON Schema for item responses
└── reports/                      # HTML & JSON test output (gitignored)
```

## What's Tested

### Smoke (`npm run test:smoke`)
- `GET /health` returns `200 OK`
- JWT `/auth/login` and `/auth/me` with Bearer token

### Contract (`npm run test:contract`)
- Live `/openapi.json` exposes `/health`, `/auth/login`, `/items`, `/items/{item_id}`

### Regression (`npm run test:regression`)
- **Happy Path:** POST → GET → PUT → PATCH → DELETE
- **Schema Validation:** Ajv checks all responses against `item-response.schema.json`
- **DB Parity:** Read-only MongoDB verification (if `MONGO_READ_URI` set)
- **Negative Cases:**
  - `401` Unauthorized (missing token)
  - `400` Bad Request (invalid ObjectId)
  - `404` Not Found (nonexistent item)

## Extending to Multi-Pod Architecture

This MVP is designed to scale to your client's multi-POD architecture. When client specs arrive:

1. Keep `packages/api-test-core` as shared runner (versioned in npm)
2. Add `pods/<pod-id>/` directories with pod-specific:
   - `pod.config.json` (owner, Jira project, source URIs)
   - `source/openapi/` and `source/postman/` (pod-owned specs)
   - `tests/api/` and `tests/ui/` (pod-specific suites)
   - `test-data/` (fixtures, no secrets)

---

**Built with:** Playwright, TypeScript, Ajv, MongoDB driver, Swagger Parser

