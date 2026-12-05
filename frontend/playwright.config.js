// Configuración de Playwright para los tests end-to-end (npm run test:e2e): abren la app en un
// navegador real y la usan como un usuario. Necesitan la base de desarrollo con los datos de
// docs/demo-seed.sql cargados. E2E_BASE_URL permite usar un despliegue ya existente.
import { defineConfig, devices } from '@playwright/test';
import process from 'node:process';

const deployedBaseURL = process.env.E2E_BASE_URL?.trim();

export default defineConfig({
  testDir: './e2e',
  // Tiempo máximo de cada test: el primer pedido a cada página puede tardar (Vite compila en dev).
  timeout: deployedBaseURL ? 120_000 : 60_000,
  expect: { timeout: deployedBaseURL ? 60_000 : 5_000 },
  reporter: [['list'], ['html', { open: 'never' }]],
  use: {
    baseURL: deployedBaseURL || 'http://localhost:5173',
    // Si un test falla, guarda captura y la traza para ver qué pasó en el reporte.
    screenshot: 'only-on-failure',
    trace: 'retain-on-failure',
  },
  projects: [{ name: 'chromium', use: { ...devices['Desktop Chrome'] } }],
  // Levanta el backend y el frontend si no están corriendo; si ya están (npm run dev en otra
  // terminal), usa esos.
  webServer: deployedBaseURL ? undefined : [
    {
      command: 'npm run dev',
      cwd: '../backend',
      url: 'http://localhost:3000/api/database/health',
      reuseExistingServer: true,
      timeout: 120_000,
    },
    {
      command: 'npm run dev',
      url: 'http://localhost:5173',
      reuseExistingServer: true,
      timeout: 120_000,
    },
  ],
});
