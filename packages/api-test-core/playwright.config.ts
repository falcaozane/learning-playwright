import path from 'node:path';
import { defineConfig } from '@playwright/test';

const repoRoot = path.resolve(import.meta.dirname, '../..');

export default defineConfig({
  testDir: './tests',
  fullyParallel: true,
  timeout: 30_000,
  reporter: [
    ['list'],
    ['html', { outputFolder: path.join(repoRoot, 'reports/html'), open: 'never' }],
    ['json', { outputFile: path.join(repoRoot, 'reports/results.json') }],
  ],
});
