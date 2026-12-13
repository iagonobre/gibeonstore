const { execFileSync } = require('child_process');
const fs = require('fs');
const path = require('path');

const raiz = path.join(__dirname, '..');
const pastas = ['src', 'scripts', 'test', 'frontend'];

function arquivosJs(pasta) {
  if (!fs.existsSync(pasta)) return [];
  return fs.readdirSync(pasta, { withFileTypes: true }).flatMap((item) => {
    const caminho = path.join(pasta, item.name);
    if (item.isDirectory()) return arquivosJs(caminho);
    return item.name.endsWith('.js') ? [caminho] : [];
  });
}

const arquivos = pastas.flatMap((p) => arquivosJs(path.join(raiz, p)));
for (const arquivo of arquivos) {
  execFileSync(process.execPath, ['--check', arquivo], { stdio: 'inherit' });
}
console.log(`Sintaxe OK em ${arquivos.length} arquivos`);

process.env.DB_PATH = ':memory:';
require('../src/app');
console.log('Módulos do servidor carregados com sucesso');
