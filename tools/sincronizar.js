import { execFileSync } from 'node:child_process';

try {
  execFileSync('git', ['pull'], { stdio: 'ignore' });
} catch {
  console.error('No se pudo actualizar el proyecto. Se cancela el inicio.');
  process.exitCode = 1;
}