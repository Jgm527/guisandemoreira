import { chmodSync, mkdirSync, writeFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const projectRoot = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const binDirectory = resolve(projectRoot, 'node_modules', '.bin');

mkdirSync(binDirectory, { recursive: true });

writeFileSync(
  resolve(binDirectory, 'concurrently.cmd'),
  '@ECHO off\r\nnode "%~dp0..\\..\\tools\\concurrently-wrapper.js" %*\r\n',
);
writeFileSync(
  resolve(binDirectory, 'concurrently.ps1'),
  '$wrapper = Join-Path $PSScriptRoot \'..\\..\\tools\\concurrently-wrapper.js\'\n& node $wrapper @args\nexit $LASTEXITCODE\n',
);

if (process.platform !== 'win32') {
  const unixShim = resolve(binDirectory, 'concurrently');
  writeFileSync(unixShim, '#!/bin/sh\nexec node "$(dirname "$0")/../../tools/concurrently-wrapper.js" "$@"\n');
  chmodSync(unixShim, 0o755);
}