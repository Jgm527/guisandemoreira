import { readFileSync } from 'node:fs';
import { spawnSync } from 'node:child_process';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const projectRoot = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const pull = spawnSync('git', ['pull'], { cwd: projectRoot, stdio: 'ignore' });

if (pull.error || pull.status !== 0) {
  console.error('No se pudo actualizar el proyecto. Se cancela el inicio.');
  process.exitCode = pull.status || 1;
} else {
  const packagePath = resolve(projectRoot, 'node_modules', 'concurrently', 'package.json');

  try {
    const concurrentlyPackage = JSON.parse(readFileSync(packagePath, 'utf8'));
    const entry = typeof concurrentlyPackage.bin === 'string'
      ? concurrentlyPackage.bin
      : concurrentlyPackage.bin?.concurrently;

    if (!entry) {
      throw new Error('No se encontró el ejecutable de concurrently.');
    }

    const cliPath = resolve(dirname(packagePath), entry);
    const result = spawnSync(process.execPath, [cliPath, ...process.argv.slice(2)], {
      cwd: projectRoot,
      stdio: 'inherit',
    });

    if (result.error) {
      throw result.error;
    }

    process.exitCode = result.status ?? 1;
  } catch {
    console.error('No se pudo iniciar el gestor de procesos.');
    process.exitCode = 1;
  }
}