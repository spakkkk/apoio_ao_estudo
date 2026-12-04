import fs from 'node:fs';
import path from 'node:path';

const event = {
  id: 'micro-avaliacao-2026-12-07',
  type: 'Micro-Avaliação',
  date: '2026-12-07',
  time: '13:15–14:05',
  minutes: 50,
  title: 'Função afim, representação gráfica, zeros e sinal',
  path: 'disciplinas/matematica-a/micro-avaliacao-2026-12-07/index.html',
  pdfPath: 'disciplinas/matematica-a/micro-avaliacao-2026-12-07/MatematicaA_Guia_Funcao_Afim.pdf',
  progressKey: 'mathematics20261207',
  sectionCount: 4,
  quizCount: 10,
  lessonIds: ['ma261207-01', 'ma261207-02', 'ma261207-03', 'ma261207-04'],
  quizIds: [
    'ma261207-q01', 'ma261207-q02', 'ma261207-q03', 'ma261207-q04', 'ma261207-q05',
    'ma261207-q06', 'ma261207-q07', 'ma261207-q08', 'ma261207-q09', 'ma261207-q10'
  ]
};

const jsonPath = path.resolve('public/data/content.json');
const data = JSON.parse(fs.readFileSync(jsonPath, 'utf8'));
const subj = data.subjects.find(s => s.id === 'matematica-a');
if (!subj) throw Error('matematica-a não encontrada em content.json');
if (!subj.events.some(e => e.id === event.id)) {
  subj.events.push(event);
  subj.updated = '2026-12-04';
  data.updated = '2026-12-04';
  fs.writeFileSync(jsonPath, JSON.stringify(data, null, 2) + '\n', 'utf8');
}

const jsPath = path.resolve('public/data/content.js');
fs.writeFileSync(jsPath, 'window.PORTAL_DATA = ' + JSON.stringify(data, null, 2) + ';\n', 'utf8');
console.log('Micro-Avaliação de Matemática A (07/12/2026) registada em content.json e content.js com sucesso.');
