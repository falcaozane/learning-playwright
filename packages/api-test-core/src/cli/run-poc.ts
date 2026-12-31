import { spawnSync } from 'node:child_process';
import path from 'node:path';

function getArg(flag: string): string | undefined {
  const idx = process.argv.indexOf(flag);
  return idx >= 0 ? process.argv[idx + 1] : undefined;
}

const env = getArg('--env');
const suite = getArg('--suite') ?? 'all';

if (!env) {
  console.error('Usage: run-poc.ts --env <name> --suite <smoke|contract|regression|all>');
  process.exit(1);
}

process.env.POC_ENV = env;

const suiteMap: Record<string, string[]> = {
  smoke: ['tests/smoke'],
  contract: ['tests/contract'],
  regression: ['tests/regression'],
  all: ['tests/smoke', 'tests/contract', 'tests/regression'],
};

const targets = suiteMap[suite];
if (!targets) {
  console.error(`Unknown suite: ${suite}`);
  process.exit(1);
}

const pkgDir = path.resolve(import.meta.dirname, '../..');
const res = spawnSync(
  'npx',
  ['playwright', 'test', '--config', 'playwright.config.ts', ...targets],
  { cwd: pkgDir, stdio: 'inherit', shell: true },
);

process.exit(res.status ?? 1);
