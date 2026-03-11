const fs = require('fs');
const path = require('path');

const buildVersion = process.env.BUILD_VERSION || new Date().toISOString();

const generatedDir = path.join(__dirname, '..', 'src', 'generated');
const publicDir = path.join(__dirname, '..', 'public');

fs.mkdirSync(generatedDir, { recursive: true });
fs.mkdirSync(publicDir, { recursive: true });

const tsContent = `export const CURRENT_BUILD_VERSION = '${buildVersion}';\n`;
fs.writeFileSync(path.join(generatedDir, 'buildVersion.ts'), tsContent, 'utf8');

const jsonContent = JSON.stringify({ version: buildVersion }, null, 2);
fs.writeFileSync(path.join(publicDir, 'build-version.json'), jsonContent, 'utf8');

console.log(`Generated build version: ${buildVersion}`);