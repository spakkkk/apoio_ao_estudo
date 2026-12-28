import { start } from './cloud-sync.js?v=20261228d';
start().catch(err => console.error('Erro ao iniciar sessão Firebase:', err));
