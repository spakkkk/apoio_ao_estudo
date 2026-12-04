import fs from 'node:fs';
import path from 'node:path';

const pub = path.resolve('public');
const contentJsonPath = path.join(pub, 'data', 'content.json');
const catalog = JSON.parse(fs.readFileSync(contentJsonPath, 'utf8'));

let errors = 0;
for (const subject of catalog.subjects || []) {
  for (const event of subject.events || []) {
    const target = path.join(pub, event.path);
    if (!fs.existsSync(target)) {
      console.error(`[ERRO] Ficheiro em falta para ${subject.id}/${event.id}: ${event.path}`);
      errors++;
      continue;
    }
    const html = fs.readFileSync(target, 'utf8');
    if (!html.includes('sessao.js') && !html.includes('rebrand.js')) {
      console.error(`[ERRO] ${event.path} não carrega sessao.js nem rebrand.js (Firebase + barra lateral unificada).`);
      errors++;
    }
  }
}

if (errors > 0) {
  console.error(`Validação falhou com ${errors} erro(s).`);
  process.exit(1);
}
console.log('Validação do portal concluída com sucesso: todos os caminhos e sessao.js/rebrand.js estão íntegros.');
