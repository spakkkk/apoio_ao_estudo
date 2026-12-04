import { start } from './cloud-sync.js?v=20261204a';
start().catch(err => console.error('Erro ao iniciar sessão Firebase:', err));
