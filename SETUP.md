# API Automation MVP — Quick Start Guide

## Prerequisites
- Node.js 18+ (npm 9+)
- Git
- Access to the FastAPI MongoDB API (Vercel deployment)

## Installation (5 minutes)

```bash
# Install dependencies
npm install

# Install Playwright browsers
npx playwright install
```

## Configuration

### 1. Set up `.env`
Copy `.env.example` to `.env` and fill in your credentials:

```bash
cp .env.example .env
```

**Required:**
- `API_BASE_URL` – FastAPI base URL (default: `https://learning-fast-api-zane.vercel.app`)
- `API_USERNAME` – test user (e.g., `qa_user`)
- `API_PASSWORD` – test password

**Optional (for MongoDB verification):**
- `MONGO_READ_URI` – read-only MongoDB connection string (SRV format)
  ```
  mongodb+srv://<readonly-user>:<password>@<cluster>.mongodb.net/?retryWrites=true&w=majority
  ```
- `MONGO_DB_NAME` – database name (default: `api_testing_db`)

### 2. Verify TypeScript

```bash
npm run typecheck
```

Expected: No output = clean compile.

## Running Tests

### All suites
```bash
npm run test:all
```

### Individual suites
```bash
npm run test:smoke       # Health + JWT auth (< 5 sec)
npm run test:contract    # OpenAPI contract check (< 5 sec)
npm run test:regression  # Full CRUD + negative + DB checks (10-30 sec)
```

### Advanced: Custom environment and suite

```bash
node --import tsx packages/api-test-core/src/cli/run-poc.ts --env local --suite smoke
```

Supported `--env`: `vercel`, `local`, `staging` (requires `.env.<name>` or matching env vars)

## Test Output

Reports are written to `reports/`:
- `reports/html/` – Interactive HTML report (open `index.html` in browser)
- `reports/results.json` – Machine-readable test results

## What Each Suite Tests

### **Smoke** (`test:smoke`)
✅ `GET /health` returns `200 OK`  
✅ JWT login via `POST /auth/login` and bearer token verification (`GET /auth/me`)

**Purpose:** Confirm API is reachable and auth flow works. Run before regression tests.

### **Contract** (`test:contract`)
✅ Live `/openapi.json` endpoint exposes all required routes:
  - `/health`
  - `/auth/login`, `/auth/me`
  - `/items`, `/items/{item_id}`

**Purpose:** Catch accidental route removal or OpenAPI spec drift. Early warning system.

### **Regression** (`test:regression`)
✅ **Happy path CRUD:** POST → GET → PUT → PATCH → DELETE  
✅ **Schema validation:** Ajv checks response JSON against `item-response.schema.json`  
✅ **DB parity** (if `MONGO_READ_URI` set): Read-only MongoDB verification of created/updated documents  
✅ **Negative cases:**
  - `401` Unauthorized (missing token)
  - `400` Bad Request (invalid ObjectId)
  - `404` Not Found (nonexistent item)

**Purpose:** Comprehensive CRUD and data consistency checks.

## Troubleshooting

### `ModuleNotFoundError: No module named 'pwdlib'`
The API server is missing dependencies. Ensure the Vercel deployment has `pip install -r requirements.txt`.

### `401 Unauthorized` on all endpoints
- Verify `API_USERNAME` and `API_PASSWORD` are correct.
- Ensure the test user exists: use `POST /auth/register` in Swagger UI to create it.

### `NXDOMAIN: _mongodb._tcp.cluster0.mongodb.net`
MongoDB connection string is invalid or the cluster doesn't exist.
- Copy the exact SRV URI from MongoDB Atlas.
- Verify network access rules allow your IP/Vercel outbound IPs.

### Tests pass locally but fail on CI/remote
- Confirm all env vars are set on the remote runner (GitHub Actions, etc.).
- Check firewall/VPN doesn't block outbound to Vercel and MongoDB.

## CI/CD Integration Example (GitHub Actions)

```yaml
name: API Automation

on: [pull_request, push]

jobs:
  api-tests:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - uses: actions/setup-node@v4
        with:
          node-version: 18
      - run: npm install
      - run: npx playwright install --with-deps
      - run: npm run test:all
        env:
          API_BASE_URL: https://learning-fast-api-zane.vercel.app
          API_USERNAME: ${{ secrets.API_USERNAME }}
          API_PASSWORD: ${{ secrets.API_PASSWORD }}
      - uses: actions/upload-artifact@v4
        if: always()
        with:
          name: playwright-report
          path: reports/html/
```

## Next Steps

### For Client Multi-POD Architecture

Once your client provides Swagger/Postman specs:

1. **Create POD structure:**
   ```
   pods/
   └── <pod-id>/
       ├── pod.config.json
       ├── source/
       │   ├── openapi/
       │   └── postman/
       └── tests/api/
   ```

2. **Extend test-core** with POD adapter:
   ```ts
   // src/sources/pod-loader.ts
   export async function loadPodOpenApi(podId: string): Promise<string[]> {
     const podConfig = readPodConfig(podId);
     return fetchLiveOpenApiPaths(podConfig.baseUrl);
   }
   ```

3. **Parameterize CLI:**
   ```bash
   npm run test:all -- --pod <pod-id> --env staging
   ```

---

**Questions?** Check [README.md](./README.md) for architecture details or the test code in `packages/api-test-core/tests/`.
