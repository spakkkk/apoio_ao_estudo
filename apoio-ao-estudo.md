---
name: apoio-ao-estudo-master
description: Protocolo único para preparar materiais do 10.º ano, integrar novas avaliações no portal spakkkk/apoio_ao_estudo, validar as duas contas (Pai e Ian) e publicar no Firebase Hosting sem percalços.
---

# SKILL ÚNICA — Portal «Apoio ao Estudo | Ian» (`spakkkk/apoio_ao_estudo`)

Usar sempre que o utilizador pedir para criar/rever materiais de estudo, adicionar um novo teste ou disciplina, ajustar a interface ou publicar alterações em `https://apoio-ao-estudo.web.app/`.

---

## 1. Regras obrigatórias de conteúdo (10.º ano)

1. **Idioma e rigor:** escrever em português de Portugal (em Inglês, usar inglês nas perguntas e exemplos quando o objetivo exigir). Usar fontes portuguesas oficiais/institucionais (DGE, IAVE, INE, Banco de Portugal, `estudoemcasaapoia.dge.mec.pt`).
2. **Alinhamento com objetivos:** cruzar cada objetivo da avaliação com os blocos de estudo e com os quizzes. Assinalar explicitamente qualquer lacuna sem inventar objetivos.
3. **Separação PDF vs. Quizzes:**
   - **PDF de estudo:** contém apenas matéria completa, algoritmos de raciocínio, exemplos resolvidos, esquemas, tabelas e caixas «Li, compreendi e consigo explicar sem consultar». Nunca incluir quizzes nem grelhas de respostas no PDF.
   - **Quizzes online:** existem apenas no portal, no formato de `exam-engine.js`, com um **mínimo obrigatório de 30 quizzes por matéria/objetivo**, contendo **10 perguntas por quiz** (total mínimo de 300 perguntas por matéria/objetivo), sempre com feedback explicativo detalhado em cada questão.
4. **Leitura visual e escaneável na «Matéria de Estudo» (`lessons`):** nunca apresentar os blocos de estudo como paredes de texto ou listas corridas densas. Estruturar sempre cada secção em **cartões temáticos**, **grelhas lado a lado** (2–3 colunas responsivas), **tabelas comparativas limpas**, **caixas de destaque** para definições/fórmulas e um **guia rápido «Como responder no teste»**, mantendo toda a informação essencial sem emojis nem ruído visual.
5. **Adaptação ao perfil VARK do Ian (Cinestésico 7 · Auricular 5 · Visual 4 · Leitura/Escrita 1):** em cada bloco de estudo (`lessons`) incluir sempre:
   - **Botão «Ouvir resumo»** (`window.speechSynthesis` em `pt-PT`) com botão «Parar», para aproveitar o canal Auricular (5) e evitar leitura passiva longa;
   - **Caso prático real** (de Portugal ou do quotidiano) ligado aos conceitos do bloco;
   - **Micro-desafio «Testa já»** (tentativa e erro com `<details>` para revelar a solução), reforçando a aprendizagem prática e cinestésica;
   - **«Receita» passo a passo** para responder a perguntas de teste.

---

## 2. Regras obrigatórias de arquitetura (`spakkkk/apoio_ao_estudo`)

1. **Inspeção real antes de editar:** verificar sempre os ficheiros atuais na branch `main` de `spakkkk/apoio_ao_estudo` antes de propor ou aplicar alterações.
2. **Progresso e notas sempre no Firebase (cloud-first):** nunca guardar progresso ou notas apenas em `localStorage`, nem introduzir bloqueios de conflito local. Usar sempre `window.IanCloud` com sincronização contínua no Firestore através de `public/assets/sessao.js`, `public/assets/exam-engine.js` e guarda singleton global para evitar duplicação da barra de conta.
3. **Barra lateral única e persistente:** nunca criar barra lateral própria. `public/assets/unified-nav-results.js` (carregado via `cloud-sync.js` e `acompanhamento.js`) é a fonte única em todas as páginas:
   - **Conta do Pai (`6X1jNaIZgMNO6CgkMXndkAHiB1m1`):** ÁREA DE ESTUDO (Visão geral, Disciplinas); ACOMPANHAR O IAN (Resumo do Ian `acompanhamento.html#report`, Notas do Ian `acompanhamento.html#grades`); AS TUAS DISCIPLINAS (6 disciplinas).
   - **Conta do Ian:** ÁREA DE ESTUDO (Visão geral, Disciplinas, Os meus resultados `resultados.html`, As minhas notas `notas.html`); AS TUAS DISCIPLINAS (6 disciplinas).
4. **Esquema normalizado de tentativas no Firebase:**
   ```json
   {
     "quizId": "q1",
     "title": "Título do Quiz",
     "at": "2026-12-10T09:15:00.000Z",
     "score": 8,
     "max": 10,
     "elapsed": 145
   }
   ```
5. **Auto-conclusão (regra das 48h) e contadores:** qualquer avaliação com `date` (`YYYY-MM-DD`) é marcada automaticamente como concluída **48 horas (2 dias) após a data do teste** (`completion-progress.js`, `dashboard.js`, `resultados.html` e `acompanhamento.js`). Os contadores da página inicial e dos cartões principais refletem apenas matérias e quizzes pendentes; o histórico completo, sessões de acesso, médias ponderadas por período e objetivos de nota (com barra de progresso, *target pill* e *diff badge*) permanecem visíveis em `resultados.html`, `notas.html` (Ian) e `acompanhamento.html` (Pai).

---

## 3. Como integrar uma nova matéria / teste (3 passos)

### Passo 1 — Criar a pasta da avaliação e o `index.html` mínimo
Criar `public/disciplinas/<disciplina>/<id-avaliacao>/index.html` (e colocar o PDF de estudo na mesma pasta), usando `sessao.js` e `exam-engine.js`, garantindo pelo menos **30 quizzes de 10 perguntas cada** distribuídos pelos grupos/objetivos:

```html
<!doctype html>
<html lang="pt-PT">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width,initial-scale=1">
  <title><Disciplina> · <Título> · Apoio ao Estudo</title>
  <link rel="icon" href="../../../assets/favicon.svg" type="image/svg+xml">
  <link rel="stylesheet" href="../../../assets/style.css">
  <link rel="stylesheet" href="../../../assets/rebrand.css">
  <link rel="stylesheet" href="../../../assets/portal-fixes.css">
  <script src="../../../data/content.js" defer></script>
  <script type="module" src="../../../assets/sessao.js"></script>
</head>
<body data-page="exam" data-root="../../../" data-subject="<disciplina>">
  <div id="app"></div>
  <script type="module">
    import { mountExamEngine } from '../../../assets/exam-engine.js';
    mountExamEngine({
      progressKey: '<chaveUnica>',
      subjectName: '<Disciplina>',
      title: '<Título do Teste>',
      subtitle: '<10.º ano · Data e duração>',
      pdfPath: '<Guia.pdf>',
      lessons: [
        { id: '<id-1>', title: '1 · <Título da secção>', html: '<p>Conteúdo estruturado, lógica e exemplos.</p>' }
      ],
      groups: [
        {
          id: '<grupo-1>',
          label: '<Nome do grupo de quizzes>',
          quizzes: [
            {
              id: '<quiz-1>',
              title: '<Título do quiz>',
              questions: [
                /* 10 perguntas por quiz; mínimo de 30 quizzes por matéria/objetivo */
                { q: '<Enunciado>', options: ['A', 'B', 'C', 'D'], answer: 0, explanation: '<Explicação>' }
              ]
            }
          ]
        }
      ]
    });
  </script>
</body>
</html>
```

### Passo 2 — Registar no catálogo (`content.json` e `content.js`)
Adicionar o evento ao array `events` da disciplina em `public/data/content.json` e `public/data/content.js`, com `progressKey`, `lessonIds` e `quizIds` (todos os ≥ 30 IDs de quizzes) exatamente iguais aos de `mountExamEngine`:

```json
{
  "id": "teste-2026-12-10",
  "type": "Teste",
  "title": "<Título do Teste>",
  "date": "2026-12-10",
  "time": "09:15–10:05",
  "minutes": 50,
  "path": "disciplinas/<disciplina>/teste-2026-12-10/index.html",
  "pdfPath": "disciplinas/<disciplina>/teste-2026-12-10/<Guia.pdf>",
  "progressKey": "<chaveUnica>",
  "lessonIds": ["<id-1>"],
  "quizIds": ["<quiz-1>", "...", "<quiz-30>"]
}
```

### Passo 3 — Entrega, validação e publicação
- **Fluxo principal (GitHub direto):** agrupar alterações num commit em inglês iniciado por `pa-est:` na branch `main` (pedindo confirmação antes de enviar).
- **No computador local do utilizador (após `Pull origin` no GitHub Desktop):**
  ```bash
  node tools/validate-portal.mjs
  node tools/test-completion.mjs
  firebase deploy --only hosting
  ```
- **Fluxo alternativo (apenas se o GitHub não estiver acessível):** entregar um único ZIP pronto a extrair na raiz do projeto, com PDFs de estudo incluídos e sem PDFs de quizzes.

---

## 4. Checklist de validação pós-deploy (ambas as contas)

- [ ] `node tools/validate-portal.mjs` e `node tools/test-completion.mjs` passam sem erros.
- [ ] **Volume de quizzes:** confirmar o mínimo de 30 quizzes com 10 perguntas cada por matéria/objetivo, todos com feedback explicativo.
- [ ] **Barra lateral idêntica** em todas as páginas (`index.html`, disciplina, teste, `resultados.html`, `notas.html` e `acompanhamento.html`), sem barra de conta duplicada.
- [ ] **Conta do Ian:** contadores na página inicial sincronizados com a regra das 48h; `resultados.html` mostra o painel de estudante com disciplinas, secções revistas, tentativas, classificações e tempos; `notas.html` apresenta notas, médias ponderadas, objetivos com barra de progresso/*diff badge* e ordenação de colunas; PDF abre e não contém quizzes.
- [ ] **Conta do Pai (`acompanhamento.html`):** `#report` mostra KPIs (incluindo visitas semanais), sessões de acesso e resumo do Ian; `#grades` permite gerir notas ponderadas por período e objetivos de nota sem erros de caminho no Firestore.
- [ ] **Sincronização Firebase:** marcar uma secção, concluir um quiz ou atualizar uma nota/objetivo, recarregar a página (`Ctrl+Shift+R`) e confirmar que os dados persistem.
