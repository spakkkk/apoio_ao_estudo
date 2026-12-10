window.geoSpeak = function(text) {
  if (!('speechSynthesis' in window)) return;
  window.speechSynthesis.cancel();
  const u = new SpeechSynthesisUtterance(text);
  u.lang = 'pt-PT';
  u.rate = 1.0;
  window.speechSynthesis.speak(u);
};
window.geoStopSpeak = function() {
  if ('speechSynthesis' in window) window.speechSynthesis.cancel();
};

window.GEO_POP_CONFIG = {
  progressKey: 'geografia20261211',
  subjectName: 'Geografia A',
  title: 'A distribuição da população portuguesa',
  subtitle: '10.º ano · 11 de dezembro de 2026 · 11:20–12:10 (50 min)',
  pdfPath: 'GeografiaA_Guia_Distribuicao_Populacao.pdf',
  lessons: [
    {
      id: 'ga261211-01',
      title: '1 · Assimetrias regionais e padrões de distribuição',
      html: `
        <div style="display:grid;gap:14px;">
          <div style="display:flex;flex-wrap:wrap;gap:8px;align-items:center;">
            <button type="button" onclick="window.geoSpeak('Bloco 1. A população portuguesa distribui-se de forma desigual. A densidade populacional calcula-se dividindo a população absoluta pela área em quilómetros quadrados. A média nacional ronda os 112 habitantes por quilómetro quadrado. As principais assimetrias são Litoral versus Interior e Norte versus Sul. Os três padrões são: litoralização, concentração junto à costa; bipolarização, concentração em Lisboa e no Porto; e despovoamento do interior.')" style="padding:7px 12px;border-radius:6px;border:1px solid #2f6f4e;background:#2f6f4e;color:#fff;font-size:13px;font-weight:600;cursor:pointer;">Ouvir resumo (pt-PT)</button>
            <button type="button" onclick="window.geoStopSpeak()" style="padding:7px 12px;border-radius:6px;border:1px solid #cbd5e1;background:#fff;color:#334e68;font-size:13px;cursor:pointer;">Parar áudio</button>
          </div>

          <div style="background:#f4f7f5;border-left:4px solid #2f6f4e;padding:12px 14px;border-radius:6px;">
            <div style="font-size:12px;text-transform:uppercase;letter-spacing:.04em;color:#2f6f4e;font-weight:700;margin-bottom:4px;">Ideia-chave e fórmula</div>
            <div>A população portuguesa distribui-se de forma muito desigual. Mede-se pela <strong>densidade populacional</strong>:</div>
            <div style="margin-top:6px;font-weight:700;color:#1f3a52;">DP = População absoluta ÷ Área (km²) <span style="font-weight:400;color:#52606d;">(média nacional ≈ 112 hab./km², Censos 2021)</span></div>
          </div>

          <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(240px,1fr));gap:10px;">
            <div style="border:1px solid #d9e2ec;border-radius:8px;padding:12px;background:#fff;">
              <div style="font-weight:700;color:#1f3a52;margin-bottom:4px;">Assimetria Litoral / Interior</div>
              <div style="font-size:14px;color:#334e68;">Forte concentração na faixa atlântica entre <strong>Viana do Castelo e Setúbal</strong> (e litoral algarvio), em contraste com o interior pouco povoado.</div>
            </div>
            <div style="border:1px solid #d9e2ec;border-radius:8px;padding:12px;background:#fff;">
              <div style="font-weight:700;color:#1f3a52;margin-bottom:4px;">Assimetria Norte / Sul</div>
              <div style="font-size:14px;color:#334e68;"><strong>Norte litoral</strong> com povoamento mais denso e disperso; <strong>Sul interior (Alentejo)</strong> com as densidades mais baixas do país.</div>
            </div>
            <div style="border:1px solid #d9e2ec;border-radius:8px;padding:12px;background:#fff;">
              <div style="font-weight:700;color:#1f3a52;margin-bottom:4px;">Regiões Autónomas</div>
              <div style="font-size:14px;color:#334e68;">Nos Açores e na Madeira, a população concentra-se nas <strong>faixas costeiras de menor altitude</strong> (ex.: Câmara de Lobos), devido ao relevo acidentado interior.</div>
            </div>
          </div>

          <table style="width:100%;border-collapse:collapse;font-size:14px;background:#fff;border:1px solid #d9e2ec;border-radius:8px;overflow:hidden;">
            <thead>
              <tr style="background:#eef4f8;color:#1f3a52;text-align:left;">
                <th style="padding:9px 12px;border-bottom:1px solid #d9e2ec;">Padrão</th>
                <th style="padding:9px 12px;border-bottom:1px solid #d9e2ec;">O que significa</th>
                <th style="padding:9px 12px;border-bottom:1px solid #d9e2ec;">Onde se vê</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td style="padding:9px 12px;border-bottom:1px solid #e6edf3;font-weight:700;color:#1f3a52;">Litoralização</td>
                <td style="padding:9px 12px;border-bottom:1px solid #e6edf3;">Concentração progressiva da população e das atividades económicas junto à costa.</td>
                <td style="padding:9px 12px;border-bottom:1px solid #e6edf3;">Faixa Viana do Castelo–Setúbal e litoral algarvio.</td>
              </tr>
              <tr>
                <td style="padding:9px 12px;border-bottom:1px solid #e6edf3;font-weight:700;color:#1f3a52;">Bipolarização</td>
                <td style="padding:9px 12px;border-bottom:1px solid #e6edf3;">Concentração acentuada em torno de dois grandes polos urbanos dominantes.</td>
                <td style="padding:9px 12px;border-bottom:1px solid #e6edf3;">Áreas Metropolitanas de Lisboa (AML) e do Porto (AMP).</td>
              </tr>
              <tr>
                <td style="padding:9px 12px;font-weight:700;color:#1f3a52;">Despovoamento do interior</td>
                <td style="padding:9px 12px;">Perda continuada de habitantes, envelhecimento e abandono rural.</td>
                <td style="padding:9px 12px;">Interior Norte/Centro e Alentejo interior.</td>
              </tr>
            </tbody>
          </table>

          <div style="border:1px solid #cbd5e1;border-radius:8px;padding:12px 14px;background:#f8fafc;font-size:14px;">
            <strong style="color:#1f3a52;">Caso real em Portugal:</strong> compara <strong>Gondomar / Porto</strong> (centenas a milhares de hab./km², na AMP) com <strong>Mértola</strong> no Alentejo (menos de 5 hab./km²). A média nacional (112 hab./km²) esconde este contraste extremo.
            <details style="margin-top:8px;">
              <summary style="cursor:pointer;font-weight:700;color:#2f6f4e;">Testa já: Um concelho tem 60 000 habitantes e 300 km². Qual é a densidade? (clica para confirmar)</summary>
              <div style="margin-top:6px;color:#334e68;">DP = 60 000 ÷ 300 = <strong>200 hab./km²</strong> (acima da média nacional).</div>
            </details>
          </div>
        </div>
      `
    },
    {
      id: 'ga261211-02',
      title: '2 · Fatores naturais e humanos (atrativos e repulsivos)',
      html: `
        <div style="display:grid;gap:14px;">
          <div style="display:flex;flex-wrap:wrap;gap:8px;align-items:center;">
            <button type="button" onclick="window.geoSpeak('Bloco 2. A distribuição da população explica-se por fatores naturais e humanos, que podem ser atrativos ou repulsivos. Naturais atrativos: relevo plano, clima ameno, solos férteis, água e proximidade do mar. Naturais repulsivos: relevo montanhoso, clima rigoroso e solos pobres. Humanos atrativos: emprego, transportes, universidades e hospitais. Humanos repulsivos: desemprego, isolamento e fecho de serviços. Hoje, os fatores humanos têm maior peso.')" style="padding:7px 12px;border-radius:6px;border:1px solid #2f6f4e;background:#2f6f4e;color:#fff;font-size:13px;font-weight:600;cursor:pointer;">Ouvir resumo (pt-PT)</button>
            <button type="button" onclick="window.geoStopSpeak()" style="padding:7px 12px;border-radius:6px;border:1px solid #cbd5e1;background:#fff;color:#334e68;font-size:13px;cursor:pointer;">Parar áudio</button>
          </div>

          <div style="background:#f4f7f5;border-left:4px solid #2f6f4e;padding:12px 14px;border-radius:6px;">
            A distribuição resulta da interação entre <strong>fatores naturais</strong> e <strong>fatores humanos</strong>. Cada um pode ser <strong>atrativo</strong> (fixa população) ou <strong>repulsivo</strong> (afasta população). Hoje, os <strong>fatores humanos têm maior peso</strong>.
          </div>

          <table style="width:100%;border-collapse:collapse;font-size:14px;background:#fff;border:1px solid #d9e2ec;">
            <thead>
              <tr style="background:#eef4f8;color:#1f3a52;text-align:left;">
                <th style="padding:9px 12px;border-bottom:1px solid #d9e2ec;width:18%;">Tipo</th>
                <th style="padding:9px 12px;border-bottom:1px solid #d9e2ec;width:41%;">Fatores atrativos (fixam)</th>
                <th style="padding:9px 12px;border-bottom:1px solid #d9e2ec;width:41%;">Fatores repulsivos (afastam)</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td style="padding:10px 12px;border-bottom:1px solid #e6edf3;font-weight:700;color:#1f3a52;vertical-align:top;">Naturais</td>
                <td style="padding:10px 12px;border-bottom:1px solid #e6edf3;vertical-align:top;">
                  Relevo plano · Clima ameno (influência marítima) · Solos férteis · Disponibilidade de água · Proximidade do mar.
                </td>
                <td style="padding:10px 12px;border-bottom:1px solid #e6edf3;vertical-align:top;">
                  Relevo montanhoso/acidentado · Clima rigoroso (amplitudes térmicas e secura) · Solos pobres ou pedregosos.
                </td>
              </tr>
              <tr>
                <td style="padding:10px 12px;font-weight:700;color:#1f3a52;vertical-align:top;">Humanos</td>
                <td style="padding:10px 12px;vertical-align:top;">
                  Emprego diversificado · Boas acessibilidades · Universidades, hospitais e cultura · Dinamismo económico.
                </td>
                <td style="padding:10px 12px;vertical-align:top;">
                  Desemprego e baixos salários · Isolamento e fracas acessibilidades · Encerramento de escolas e centros de saúde.
                </td>
              </tr>
            </tbody>
          </table>

          <div style="background:#eef4f8;border-radius:8px;padding:12px 14px;font-size:14px;">
            <strong style="color:#1f3a52;">Receita para responder no teste (4 passos):</strong>
            <span style="color:#334e68;"> 1) Identifica a região → 2) Indica se a densidade é alta ou baixa → 3) Combina 1 fator natural + 2 fatores humanos (atrativos ou repulsivos) → 4) Fecha com a consequência demográfica.</span>
          </div>

          <div style="border:1px solid #cbd5e1;border-radius:8px;padding:12px 14px;background:#f8fafc;font-size:14px;">
            <strong style="color:#1f3a52;">Caso real:</strong> Uma família jovem muda-se de uma aldeia em Trás-os-Montes para a Área Metropolitana do Porto porque fechou a escola primária e surgiu emprego qualificado no Porto.
            <details style="margin-top:8px;">
              <summary style="cursor:pointer;font-weight:700;color:#2f6f4e;">Testa já: Classifica os fatores presentes neste caso (clica para confirmar)</summary>
              <div style="margin-top:6px;color:#334e68;">Fecho da escola = <strong>fator humano repulsivo</strong>; emprego qualificado no Porto = <strong>fator humano atrativo</strong>.</div>
            </details>
          </div>
        </div>
      `
    },
    {
      id: 'ga261211-03',
      title: '3 · Capacidade de carga humana do território',
      html: `
        <div style="display:grid;gap:14px;">
          <div style="display:flex;flex-wrap:wrap;gap:8px;align-items:center;">
            <button type="button" onclick="window.geoSpeak('Bloco 3. A capacidade de carga humana é o número máximo de habitantes que um território suporta de forma sustentável, sem degradar o ambiente nem a qualidade de vida. No litoral há sobrecarga: rendas altas, trânsito, poluição e serviços saturados. No interior há subaproveitamento: abandono de terras, maior risco de incêndios rurais e encerramento de serviços.')" style="padding:7px 12px;border-radius:6px;border:1px solid #2f6f4e;background:#2f6f4e;color:#fff;font-size:13px;font-weight:600;cursor:pointer;">Ouvir resumo (pt-PT)</button>
            <button type="button" onclick="window.geoStopSpeak()" style="padding:7px 12px;border-radius:6px;border:1px solid #cbd5e1;background:#fff;color:#334e68;font-size:13px;cursor:pointer;">Parar áudio</button>
          </div>

          <div style="background:#f4f7f5;border-left:4px solid #2f6f4e;padding:12px 14px;border-radius:6px;">
            <div style="font-size:12px;text-transform:uppercase;letter-spacing:.04em;color:#2f6f4e;font-weight:700;margin-bottom:4px;">Definição</div>
            <div>A <strong>capacidade de carga humana</strong> é o número máximo de habitantes que um território consegue suportar de forma sustentável (recursos, infraestruturas e serviços), sem degradar o ambiente nem a qualidade de vida.</div>
          </div>

          <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(260px,1fr));gap:12px;">
            <div style="border:1px solid #e6c9c9;background:#fdf8f8;border-radius:8px;padding:12px 14px;">
              <div style="font-weight:700;color:#8a2c2c;margin-bottom:6px;">Litoral e áreas metropolitanas · Sobrecarga</div>
              <div style="font-size:14px;color:#334e68;line-height:1.5;">
                • Pressão na habitação (preços elevados)<br>
                • Congestionamento de trânsito e poluição<br>
                • Saturação de hospitais, escolas e transportes<br>
                • Artificialização do solo e vulnerabilidade costeira
              </div>
            </div>
            <div style="border:1px solid #d9e2ec;background:#f8fafc;border-radius:8px;padding:12px 14px;">
              <div style="font-weight:700;color:#1f3a52;margin-bottom:6px;">Interior rural · Subaproveitamento</div>
              <div style="font-size:14px;color:#334e68;line-height:1.5;">
                • Abandono agrícola e florestal (maior risco de incêndios)<br>
                • Encerramento de serviços por falta de utentes<br>
                • Perda de património e massa crítica<br>
                • Ciclo vicioso de despovoamento e envelhecimento
              </div>
            </div>
          </div>

          <div style="border:1px solid #cbd5e1;border-radius:8px;padding:12px 14px;background:#f8fafc;font-size:14px;">
            <strong style="color:#1f3a52;">Caso real:</strong> Nas horas de ponta, os acessos a Lisboa e ao Porto ficam congestionados enquanto no interior milhares de hectares de floresta ficam sem gestão.
            <details style="margin-top:8px;">
              <summary style="cursor:pointer;font-weight:700;color:#2f6f4e;">Testa já: Em 1 frase, diz porque é que isto compromete a capacidade de carga (clica para confirmar)</summary>
              <div style="margin-top:6px;color:#334e68;">O litoral sofre <strong>sobrecarga</strong> (saturação de infraestruturas e poluição) e o interior sofre <strong>abandono</strong> (aumento do risco de incêndios e fecho de serviços).</div>
            </details>
          </div>
        </div>
      `
    },
    {
      id: 'ga261211-04',
      title: '4 · Medidas de coesão territorial e ordenamento do território',
      html: `
        <div style="display:grid;gap:14px;">
          <div style="display:flex;flex-wrap:wrap;gap:8px;align-items:center;">
            <button type="button" onclick="window.geoSpeak('Bloco 4. Para corrigir assimetrias aplicam-se medidas de coesão territorial, para reduzir desigualdades entre regiões, e de ordenamento do território, para planear o uso do solo, como o PDM. Exemplos de medidas para fixar população no interior: benefícios fiscais para empresas, teletrabalho, fibra ótica e 5G, melhoria ferroviária, habitação jovem acessível, escolas e centros de saúde de proximidade e reforço das cidades médias.')" style="padding:7px 12px;border-radius:6px;border:1px solid #2f6f4e;background:#2f6f4e;color:#fff;font-size:13px;font-weight:600;cursor:pointer;">Ouvir resumo (pt-PT)</button>
            <button type="button" onclick="window.geoStopSpeak()" style="padding:7px 12px;border-radius:6px;border:1px solid #cbd5e1;background:#fff;color:#334e68;font-size:13px;cursor:pointer;">Parar áudio</button>
          </div>

          <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(260px,1fr));gap:10px;">
            <div style="background:#f4f7f5;border-left:4px solid #2f6f4e;padding:11px 14px;border-radius:6px;">
              <strong style="color:#1f3a52;">Coesão territorial</strong><br>
              <span style="font-size:14px;color:#334e68;">Reduzir desigualdades económicas e sociais entre regiões, garantindo igualdade de oportunidades.</span>
            </div>
            <div style="background:#eef4f8;border-left:4px solid #1f3a52;padding:11px 14px;border-radius:6px;">
              <strong style="color:#1f3a52;">Ordenamento do território</strong><br>
              <span style="font-size:14px;color:#334e68;">Planear e gerir de forma equilibrada a ocupação e o uso do solo (ex.: Planos Diretores Municipais — PDM).</span>
            </div>
          </div>

          <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(220px,1fr));gap:10px;">
            <div style="border:1px solid #d9e2ec;border-radius:8px;padding:12px;background:#fff;">
              <div style="font-weight:700;color:#2f6f4e;margin-bottom:4px;">Economia e emprego</div>
              <div style="font-size:14px;color:#334e68;">Benefícios fiscais para empresas no interior, empreendedorismo, produtos locais, turismo sustentável e teletrabalho.</div>
            </div>
            <div style="border:1px solid #d9e2ec;border-radius:8px;padding:12px;background:#fff;">
              <div style="font-weight:700;color:#2f6f4e;margin-bottom:4px;">Acessibilidades e digital</div>
              <div style="font-size:14px;color:#334e68;">Melhoria ferroviária e rodoviária, transportes públicos flexíveis e cobertura de fibra ótica e 5G.</div>
            </div>
            <div style="border:1px solid #d9e2ec;border-radius:8px;padding:12px;background:#fff;">
              <div style="font-weight:700;color:#2f6f4e;margin-bottom:4px;">Serviços e habitação</div>
              <div style="font-size:14px;color:#334e68;">Reforço de escolas e centros de saúde, apoios à habitação jovem, reabilitação urbana e cidades médias como polos regionais.</div>
            </div>
          </div>

          <div style="border:1px solid #cbd5e1;border-radius:8px;padding:12px 14px;background:#f8fafc;font-size:14px;">
            <strong style="color:#1f3a52;">Caso prático:</strong> Imagina que és presidente da Câmara de um município do interior e queres fixar 50 famílias jovens.
            <details style="margin-top:8px;">
              <summary style="cursor:pointer;font-weight:700;color:#2f6f4e;">Testa já: Escolhe 3 medidas concretas antes de ver a resposta (clica para confirmar)</summary>
              <div style="margin-top:6px;color:#334e68;">Exemplo de resposta completa: 1) <strong>IRC reduzido</strong> e espaços de coworking/fibra ótica para atrair emprego e teletrabalho; 2) <strong>Apoio à habitação jovem</strong> e reabilitação de casas; 3) <strong>Garantia de escola, creche e centro de saúde</strong> abertos.</div>
            </details>
          </div>
        </div>
      `
    }
  ],
  groups: [
    {
      id: 'ga261211-g1',
      label: 'Objetivo 1 · Assimetrias, padrões e fatores',
      quizzes: [
        {
          id: 'ga261211-q01',
          title: 'Quiz 01 · Densidade e assimetrias regionais',
          questions: [
            { q: 'Qual é a fórmula correta da densidade populacional?', options: ['População absoluta ÷ Área (km²)', 'Área (km²) ÷ População absoluta', 'População absoluta × Área (km²)', 'Natalidade − Mortalidade'], answer: 0, explanation: 'A densidade populacional expressa o número médio de habitantes por km².' },
            { q: 'Em Portugal continental, qual é a assimetria mais marcante?', options: ['Litoral muito povoado vs. interior despovoado', 'Interior muito povoado vs. litoral deserto', 'Distribuição uniforme em todos os concelhos', 'Sul mais povoado do que a faixa litoral norte'], answer: 0, explanation: 'A maior parte da população concentra-se na faixa litoral entre Viana do Castelo e Setúbal e no litoral algarvio.' },
            { q: 'Como se caracteriza a assimetria Norte/Sul em Portugal continental?', options: ['Norte litoral mais denso e Alentejo com densidades muito baixas', 'Alentejo com a maior densidade do país', 'Norte interior mais denso do que o litoral', 'Ausência de diferenças entre Norte e Sul'], answer: 0, explanation: 'O Norte litoral apresenta povoamento denso e disperso, enquanto o Alentejo regista as densidades mais baixas.' },
            { q: 'Nas Regiões Autónomas da Madeira e dos Açores, onde se concentra mais a população?', options: ['Nas faixas costeiras de menor altitude', 'Nos picos montanhosos do interior', 'Apenas nas ilhas desabitadas', 'De forma idêntica em toda a altitude'], answer: 0, explanation: 'O relevo acidentado do interior das ilhas concentra o povoamento junto à costa.' },
            { q: 'Um concelho com 50 000 habitantes e 250 km² tem que densidade populacional?', options: ['200 hab./km²', '50 hab./km²', '125 hab./km²', '500 hab./km²'], answer: 0, explanation: '50 000 ÷ 250 = 200 habitantes por km².' },
            { q: 'Que região portuguesa apresenta tradicionalmente as menores densidades populacionais?', options: ['Alentejo interior e interior Norte/Centro', 'Área Metropolitana de Lisboa', 'Área Metropolitana do Porto', 'Litoral do Algarve'], answer: 0, explanation: 'O interior rural, em especial o Alentejo e Trás-os-Montes/Beira Interior, regista valores muito baixos.' },
            { q: 'O que indica uma densidade populacional elevada?', options: ['Grande concentração de habitantes por unidade de área', 'Elevada taxa de natalidade garantida', 'Baixa esperança média de vida', 'Grande extensão territorial pouco ocupada'], answer: 0, explanation: 'A densidade relaciona apenas população e superfície, indicando concentração espacial.' },
            { q: 'Câmara de Lobos, na Ilha da Madeira, ilustra que padrão insular?', options: ['Povoamento concentrado na faixa costeira', 'Povoamento exclusivamente de alta montanha', 'Despovoamento total da costa', 'Bipolarização continental'], answer: 0, explanation: 'Como na generalidade da Madeira, a população concentra-se junto ao mar, onde o relevo é menos íngreme.' },
            { q: 'Qual é o valor aproximado da densidade média de Portugal (Censos 2021, INE)?', options: ['Cerca de 112 hab./km²', 'Cerca de 12 hab./km²', 'Cerca de 500 hab./km²', 'Cerca de 900 hab./km²'], answer: 0, explanation: 'A média nacional ronda os 112 hab./km², escondendo grandes contrastes regionais.' },
            { q: 'Porque é que a média nacional de densidade não basta para descrever Portugal?', options: ['Porque oculta fortes contrastes entre litoral urbano e interior rural', 'Porque muda todos os dias', 'Porque não inclui as Regiões Autónomas', 'Porque só mede a população ativa'], answer: 0, explanation: 'Uma média esconde os extremos entre concelhos muito povoados e concelhos quase vazios.' }
          ]
        },
        {
          id: 'ga261211-q02',
          title: 'Quiz 02 · Litoralização, bipolarização e despovoamento',
          questions: [
            { q: 'O que significa litoralização?', options: ['Concentração da população e atividades económicas na faixa costeira', 'Saída da população do litoral para o interior', 'Construção de fronteiras marítimas', 'Aumento exclusivo da pesca tradicional'], answer: 0, explanation: 'Litoralização é o processo de concentração demográfica e económica junto ao litoral.' },
            { q: 'O que caracteriza a bipolarização em Portugal?', options: ['Concentração populacional em torno de Lisboa e do Porto', 'Divisão igualitária da população por duas ilhas', 'Existência de dois climas opostos', 'Migração exclusiva para dois países estrangeiros'], answer: 0, explanation: 'As Áreas Metropolitanas de Lisboa e do Porto concentram quase metade da população portuguesa.' },
            { q: 'O que é o despovoamento do interior?', options: ['Perda continuada de população e envelhecimento nas regiões interiores', 'Crescimento rápido das aldeias do interior', 'Aumento da densidade populacional no Alentejo', 'Expansão industrial no interior montanhoso'], answer: 0, explanation: 'O êxodo rural e a emigração provocaram perda de efetivos e envelhecimento no interior.' },
            { q: 'Que processo histórico alimentou simultaneamente a litoralização e o despovoamento do interior?', options: ['O êxodo rural em busca de emprego e melhores condições de vida', 'A proibição de viver no litoral', 'O aumento da agricultura de subsistência no interior', 'A descoberta de petróleo no interior'], answer: 0, explanation: 'A saída de população das áreas rurais para as cidades litorais reforçou ambos os fenómenos.' },
            { q: 'Qual destas áreas pertence ao eixo principal de litoralização em Portugal?', options: ['Faixa entre Viana do Castelo e Setúbal', 'Fronteira de Bragança a Portalegre', 'Planalto mirandês', 'Serra da Estrela'], answer: 0, explanation: 'A faixa atlântica de Viana do Castelo a Setúbal concentra a maioria da população e da economia.' },
            { q: 'A bipolarização reforça sobretudo que áreas?', options: ['Áreas Metropolitanas de Lisboa e do Porto', 'Beira Baixa e Alto Alentejo', 'Alto Tâmega e Terras de Trás-os-Montes', 'Baixo Alentejo e Médio Tejo'], answer: 0, explanation: 'Lisboa e Porto funcionam como os dois grandes polos atratores do país.' },
            { q: 'Que consequência demográfica acompanha o despovoamento do interior?', options: ['Envelhecimento acentuado e baixa natalidade', 'Rejuvenescimento rápido da população', 'Aumento da densidade populacional', 'Redução da idade média dos residentes'], answer: 0, explanation: 'Como saem sobretudo jovens adultos, a população restante envelhece e nascem menos crianças.' },
            { q: 'Segundo o texto da pág. 75 do manual, para onde se deslocaram muitas pessoas à procura de oportunidades?', options: ['Para o estrangeiro ou para as cidades do país', 'Apenas para as serras do interior', 'Para zonas sem transportes', 'Exclusivamente para o Alentejo'], answer: 0, explanation: 'O texto refere que as pessoas emigravam para o estrangeiro ou deslocavam-se para as cidades do país.' },
            { q: 'Qual é a relação entre litoralização e bipolarização?', options: ['A bipolarização intensifica a litoralização em torno de Lisboa e do Porto', 'São fenómenos opostos que se anulam', 'A bipolarização ocorre apenas no interior', 'Não têm qualquer ligação geográfica'], answer: 0, explanation: 'Ambos os polos (Lisboa e Porto) situam-se no litoral, reforçando a concentração costeira.' },
            { q: 'O que distingue despovoamento de envelhecimento?', options: ['Despovoamento é perda de habitantes; envelhecimento é aumento do peso de idosos', 'São exatamente sinónimos', 'Despovoamento só ocorre nas cidades', 'Envelhecimento só ocorre no litoral'], answer: 0, explanation: 'Embora interligados, despovoamento refere-se à diminuição do número de habitantes e envelhecimento à estrutura etária.' }
          ]
        },
        {
          id: 'ga261211-q03',
          title: 'Quiz 03 · Fatores naturais (atrativos e repulsivos)',
          questions: [
            { q: 'Qual destes é um fator natural atrativo?', options: ['Relevo plano e solos férteis', 'Clima muito rigoroso', 'Escassez de água', 'Altitude elevada com vertentes íngremes'], answer: 0, explanation: 'Relevo plano e solos férteis facilitam a agricultura, a construção e as acessibilidades.' },
            { q: 'Qual destes é um fator natural repulsivo?', options: ['Relevo montanhoso acidentado', 'Proximidade do mar', 'Clima ameno', 'Presença de rios navegáveis'], answer: 0, explanation: 'O relevo acidentado dificulta a construção de vias de comunicação e a atividade agrícola.' },
            { q: 'Porque é que o clima do litoral português é considerado atrativo?', options: ['Apresenta temperaturas mais amenas devido à influência marítima', 'Tem amplitudes térmicas extremas', 'Não tem qualquer precipitação', 'Apresenta neve todo o ano'], answer: 0, explanation: 'O oceano Atlântico modera as temperaturas, evitando extremos térmicos.' },
            { q: 'Que fator natural explica a baixa densidade em áreas montanhosas do interior Norte?', options: ['Relevo acidentado e clima mais rigoroso', 'Excesso de praias', 'Solos aluviais muito planos', 'Proximidade de grandes portos marítimos'], answer: 0, explanation: 'A altitude e o relevo dificultam acessos e tornam os invernos mais frios.' },
            { q: 'A proximidade do mar atua historicamente como fator atrativo porque:', options: ['Favorece a pesca, o comércio marítimo e o turismo', 'Impede a construção de cidades', 'Torna os solos estéreis', 'Aumenta a amplitude térmica'], answer: 0, explanation: 'O mar permitiu o desenvolvimento de portos, pesca, indústria e turismo.' },
            { q: 'Qual é o papel da disponibilidade de água na fixação humana?', options: ['É um fator natural atrativo essencial para consumo, agricultura e indústria', 'É um fator repulsivo', 'É irrelevante na distribuição histórica', 'É um fator exclusivamente humano'], answer: 0, explanation: 'As populações fixaram-se historicamente junto a rios e zonas com água abundante.' },
            { q: 'No interior sul (Alentejo), que fator natural contribui para menor densidade?', options: ['Verões quentes e secos com menor disponibilidade hídrica', 'Excesso de altitude acima de 2000 metros', 'Clima polar', 'Abundância de portos naturais'], answer: 0, explanation: 'A secura estival e a irregularidade das chuvas limitaram historicamente a fixação densa.' },
            { q: 'Os fatores naturais determinam sozinhos a distribuição atual da população?', options: ['Não; atuam em conjunto com fatores humanos, hoje predominantes', 'Sim, os fatores humanos não têm influência', 'Apenas nas cidades', 'Apenas no século XXI'], answer: 0, explanation: 'A tecnologia reduziu condicionalismos naturais, dando maior peso aos fatores humanos.' },
            { q: 'Os vales fluviais férteis (como o do Tejo ou do Mondego) são:', options: ['Fatores naturais atrativos', 'Fatores naturais repulsivos', 'Fatores humanos repulsivos', 'Barreiras absolutas ao povoamento'], answer: 0, explanation: 'Oferecem água, solos férteis e corredores naturais de circulação.' },
            { q: 'Qual das opções classifica corretamente «solos pedregosos e pobres»?', options: ['Fator natural repulsivo', 'Fator natural atrativo', 'Fator humano atrativo', 'Fator humano repulsivo'], answer: 0, explanation: 'Solos pobres dificultam a produção agrícola e desfavorecem a fixação.' }
          ]
        },
        {
          id: 'ga261211-q04',
          title: 'Quiz 04 · Fatores humanos (atrativos e repulsivos)',
          questions: [
            { q: 'Qual destes é um fator humano atrativo?', options: ['Maior oferta de emprego e serviços especializados', 'Encerramento de escolas locais', 'Isolamento geográfico', 'Falta de transportes públicos'], answer: 0, explanation: 'Emprego, saúde, educação e cultura atraem população para as cidades.' },
            { q: 'Qual destes é um fator humano repulsivo?', options: ['Escassez de emprego e fracas acessibilidades', 'Presença de universidades', 'Rede densa de autoestradas e comboios', 'Dinamismo industrial e tecnológico'], answer: 0, explanation: 'A falta de oportunidades e o isolamento levam à saída de residentes.' },
            { q: 'Porque têm hoje os fatores humanos maior peso do que os naturais?', options: ['Porque as pessoas deslocam-se sobretudo em busca de emprego, serviços e qualidade de vida', 'Porque o clima deixou de existir', 'Porque o relevo foi totalmente aplanado', 'Porque ninguém vive perto do mar'], answer: 0, explanation: 'O desenvolvimento económico e a mobilidade tornaram os fatores socioeconómicos decisivos.' },
            { q: 'O encerramento de centros de saúde e escolas no interior funciona como:', options: ['Fator humano repulsivo que acelera o despovoamento', 'Fator natural atrativo', 'Medida de coesão territorial', 'Estímulo à fixação de famílias jovens'], answer: 0, explanation: 'Sem serviços essenciais, as famílias jovens tendem a sair ou a não se fixar.' },
            { q: 'A concentração de universidades em Lisboa, Porto e Coimbra atua como:', options: ['Fator humano atrativo para jovens', 'Fator natural repulsivo', 'Causa direta do despovoamento do litoral', 'Fator climático'], answer: 0, explanation: 'Atrai estudantes de todo o país, muitos dos quais permanecem após a formação.' },
            { q: 'Como influenciam as redes de transportes a distribuição da população?', options: ['Melhores acessibilidades atraem empresas e residentes', 'Reduzem sempre a população local', 'Só interessam para a agricultura', 'São um fator natural'], answer: 0, explanation: 'Boas ligações rodoviárias e ferroviárias aumentam a atratividade económica.' },
            { q: 'Que fator humano explica a atração exercida pelas Áreas Metropolitanas?', options: ['Concentração de emprego no setor terciário e industrial, serviços e equipamentos', 'Ausência de comércio', 'Predomínio exclusivo da agricultura', 'Falta de infraestruturas'], answer: 0, explanation: 'As metrópoles concentram a maior parte das empresas, serviços e infraestruturas.' },
            { q: 'O texto da pág. 75 afirma que «o desenvolvimento do país empurrou as pessoas para fora de algumas zonas». Isto evidencia:', options: ['O peso dos fatores humanos (oportunidades e qualidade de vida)', 'Apenas fatores sísmicos', 'A inexistência de migrações internas', 'O fim da litoralização'], answer: 0, explanation: 'A desigual distribuição do desenvolvimento económico motivou a saída das zonas menos dinâmicas.' },
            { q: 'O desenvolvimento turístico no litoral algarvio é um exemplo de:', options: ['Fator humano (económico) combinado com fator natural atrativo', 'Fator exclusivamente repulsivo', 'Despovoamento do litoral', 'Isolamento territorial'], answer: 0, explanation: 'O clima e as praias (naturais) combinam-se com o turismo e o emprego (humanos).' },
            { q: 'Qual das opções apresenta dois fatores humanos repulsivos?', options: ['Desemprego e encerramento de serviços públicos', 'Clima ameno e solos férteis', 'Universidades e hospitais centrais', 'Relevo plano e portos marítimos'], answer: 0, explanation: 'Ambos resultam da organização socioeconómica e afastam população.' }
          ]
        }
      ]
    },
    {
      id: 'ga261211-g2',
      label: 'Objetivo 2 · Capacidade de carga humana',
      quizzes: [
        {
          id: 'ga261211-q05',
          title: 'Quiz 05 · Conceito de capacidade de carga humana',
          questions: [
            { q: 'O que é a capacidade de carga humana de um território?', options: ['O número máximo de habitantes que o território suporta de forma sustentável', 'O peso total dos edifícios numa cidade', 'A população mínima necessária para criar um município', 'O número de turistas num verão'], answer: 0, explanation: 'Mede o limite sustentável de população face aos recursos, infraestruturas e serviços.' },
            { q: 'Quando é ultrapassada a capacidade de carga humana de uma região?', options: ['Quando a pressão populacional degrada recursos, ambiente e qualidade de vida', 'Quando a população diminui ligeiramente', 'Quando existem espaços verdes suficientes', 'Quando há equilíbrio entre habitação e procura'], answer: 0, explanation: 'A sobrecarga manifesta-se na degradação ambiental e na saturação de serviços.' },
            { q: 'A capacidade de carga humana é igual em todos os territórios?', options: ['Não; depende dos recursos, infraestruturas, tecnologia e ordenamento', 'Sim, é sempre 100 hab./km²', 'Depende apenas da latitude', 'É sempre infinita nas cidades'], answer: 0, explanation: 'Cada território tem limites distintos consoante a sua base de recursos e equipamentos.' },
            { q: 'Que elementos determinam a capacidade de carga humana?', options: ['Recursos naturais, infraestruturas, equipamentos coletivos e serviços', 'Apenas o número de carros', 'Apenas a altitude média', 'Apenas a taxa de natalidade'], answer: 0, explanation: 'Envolve tanto a sustentação ambiental como a capacidade de resposta social e económica.' },
            { q: 'No esquema da pág. 74 do manual, o que compromete a capacidade de carga humana?', options: ['Os padrões de litoralização, bipolarização e despovoamento do interior', 'Apenas a existência de rios', 'Apenas o turismo rural', 'A divisão administrativa em freguesias'], answer: 0, explanation: 'Os desequilíbrios extremos (excesso num lado, falta no outro) comprometem o equilíbrio territorial.' },
            { q: 'A capacidade de carga humana pode ser alterada pela ação humana?', options: ['Sim, através de infraestruturas, tecnologia e gestão sustentável', 'Não, é totalmente fixa e imutável', 'Apenas por terramotos', 'Apenas reduzindo a área do país'], answer: 0, explanation: 'O investimento em saneamento, transportes e gestão de recursos altera a capacidade de suporte.' },
            { q: 'Qual é o objetivo de respeitar a capacidade de carga humana?', options: ['Garantir desenvolvimento sustentável e qualidade de vida', 'Maximizar a poluição industrial', 'Concentrar toda a população numa só cidade', 'Abandonar o espaço rural'], answer: 0, explanation: 'Equilibrar população e recursos preserva o ambiente e o bem-estar social.' },
            { q: 'Um território com sobrecarga apresenta tipicamente:', options: ['Saturação de infraestruturas e degradação ambiental', 'Excesso de habitações vazias a baixo preço', 'Ausência total de trânsito', 'Subaproveitamento de hospitais'], answer: 0, explanation: 'Quando a procura excede a oferta sustentável, os serviços saturam e o ambiente degrada-se.' },
            { q: 'Porque é que o despovoamento também afeta negativamente a gestão do território?', options: ['Porque provoca abandono de recursos e perda de massa crítica para manter serviços', 'Porque aumenta o congestionamento rodoviário', 'Porque gera excesso de construção na costa', 'Porque elimina o risco de incêndios'], answer: 0, explanation: 'Sem população suficiente, terras ficam ao abandono e serviços encerram.' },
            { q: 'Qual das frases está correta?', options: ['As assimetrias regionais comprometem a capacidade de carga tanto no litoral como no interior', 'Só o litoral tem capacidade de carga', 'O interior não tem qualquer problema territorial', 'Bipolarização melhora sempre a capacidade de carga'], answer: 0, explanation: 'O litoral sofre sobrecarga e o interior sofre abandono e perda de serviços.' }
          ]
        },
        {
          id: 'ga261211-q06',
          title: 'Quiz 06 · Pressão e sobrecarga no litoral',
          questions: [
            { q: 'Qual é uma consequência direta da sobrecarga populacional nas áreas metropolitanas?', options: ['Congestionamento de trânsito e poluição atmosférica', 'Queda acentuada dos preços da habitação', 'Abandono de escolas por falta de alunos', 'Desaparecimento do setor dos serviços'], answer: 0, explanation: 'A elevada concentração aumenta deslocações pendulares, tráfego e emissões.' },
            { q: 'Como afeta a litoralização o mercado da habitação?', options: ['Aumenta a procura e faz subir os preços das casas e rendas', 'Torna todas as casas gratuitas', 'Elimina a construção urbana', 'Reduz a procura de alojamento'], answer: 0, explanation: 'Muita procura num espaço limitado gera pressão imobiliária.' },
            { q: 'O que significa artificialização do solo nas zonas litorais?', options: ['Substituição de solos agrícolas e naturais por edifícios, estradas e infraestruturas', 'Plantação de floresta autóctone', 'Criação de reservas naturais', 'Aumento da fertilidade dos solos'], answer: 0, explanation: 'A expansão urbana impermeabiliza solos e reduz áreas naturais e agrícolas.' },
            { q: 'Qual é um problema ambiental agravado pela concentração populacional na costa?', options: ['Pressão sobre recursos hídricos, erosão costeira e gestão de resíduos', 'Diminuição da produção de lixo urbano', 'Recuperação automática das dunas', 'Ausência de ruído urbano'], answer: 0, explanation: 'Mais habitantes e construção junto ao mar aumentam resíduos, consumo de água e vulnerabilidade costeira.' },
            { q: 'Na saúde e educação, a sobrecarga no litoral pode traduzir-se em:', options: ['Listas de espera, urgências sobrelotadas e turmas cheias', 'Hospitais sem utentes', 'Escolas vazias sem alunos', 'Excesso de vagas por preencher'], answer: 0, explanation: 'Quando a população cresce mais depressa do que os equipamentos, os serviços ficam saturados.' },
            { q: 'Os movimentos pendulares intensos em Lisboa e no Porto resultam de:', options: ['Separação entre áreas residenciais periféricas e polos centrais de emprego', 'Ausência de emprego nas cidades', 'Proibição de transportes públicos', 'Despovoamento das periferias'], answer: 0, explanation: 'Os preços elevados no centro empurram residentes para as periferias, aumentando viagens diárias.' },
            { q: 'A impermeabilização excessiva do solo nas cidades aumenta o risco de:', options: ['Inundações urbanas em episódios de chuva intensa', 'Seca imediata dos rios', 'Erupções vulcânicas', 'Queda de neve'], answer: 0, explanation: 'O asfalto e o betão impedem a infiltração da água da chuva.' },
            { q: 'Porque é que a construção em cima de dunas e arribas é perigosa?', options: ['Aumenta a vulnerabilidade à erosão costeira e ao galgamento oceânico', 'Protege as praias da erosão', 'Aumenta a biodiversidade marinha', 'Reduz a densidade populacional'], answer: 0, explanation: 'Destrói defesas naturais da costa e expõe pessoas e bens ao avanço do mar.' },
            { q: 'Qual destes problemas NÃO é típico da sobrecarga no litoral?', options: ['Abandono de terras agrícolas por falta de habitantes', 'Congestionamento rodoviário', 'Poluição sonora', 'Elevado custo da habitação'], answer: 0, explanation: 'O abandono de terras por falta de habitantes é típico do interior despovoado.' },
            { q: 'Como se relaciona a bipolarização com a qualidade de vida?', options: ['Em excesso, gera custos elevados, perda de tempo em deslocações e poluição', 'Elimina todos os problemas ambientais', 'Garante sempre rendas baixas', 'Impede o crescimento das periferias'], answer: 0, explanation: 'Apesar das oportunidades económicas, a concentração excessiva traz custos sociais e ambientais.' }
          ]
        },
        {
          id: 'ga261211-q07',
          title: 'Quiz 07 · Despovoamento e vulnerabilidade no interior',
          questions: [
            { q: 'Que problema ambiental é agravado pelo abandono agrícola e florestal no interior?', options: ['Aumento do risco e da intensidade dos incêndios rurais', 'Subida do nível do mar', 'Poluição sonora urbana', 'Congestionamento de autoestradas'], answer: 0, explanation: 'Sem gestão humana, acumula-se biomassa combustível nos terrenos abandonados.' },
            { q: 'O que é o ciclo vicioso do despovoamento do interior?', options: ['Menos população leva ao fecho de serviços, o que provoca ainda mais saídas', 'Mais serviços atraem cada vez menos pessoas', 'O aumento da natalidade reduz a população', 'A chegada de empresas fecha escolas'], answer: 0, explanation: 'A perda de habitantes reduz a viabilidade de serviços, tornando o território menos atrativo.' },
            { q: 'Como afeta o despovoamento os equipamentos públicos (escolas, centros de saúde)?', options: ['Reduz o número de utentes e leva frequentemente ao encerramento ou concentração', 'Obriga à construção de arranha-céus', 'Provoca sobrelotação extrema', 'Aumenta o número de alunos por turma'], answer: 0, explanation: 'Com poucos residentes, muitos serviços de proximidade perdem escala.' },
            { q: 'Que impacto tem a saída de jovens na economia do interior?', options: ['Falta de mão de obra e menor dinamismo empresarial', 'Aumento imediato da inovação industrial', 'Excesso de trabalhadores disponíveis', 'Crescimento rápido do consumo local'], answer: 0, explanation: 'Sem população jovem ativa, diminui o empreendedorismo e o consumo.' },
            { q: 'O abandono de aldeias no interior provoca também:', options: ['Perda de património cultural, tradições e paisagens rurais', 'Aumento da densidade populacional', 'Redução do envelhecimento', 'Saturação dos transportes públicos'], answer: 0, explanation: 'Com o desaparecimento das comunidades, perdem-se saberes e património edificado.' },
            { q: 'No interior, o envelhecimento combinado com o isolamento gera que desafio social?', options: ['Solidão dos idosos e maior dificuldade no acesso a cuidados de saúde', 'Falta de vagas em creches sobrelotadas', 'Excesso de trânsito noturno', 'Falta de espaço habitacional'], answer: 0, explanation: 'População idosa dispersa exige cuidados de saúde e apoio social de proximidade.' },
            { q: 'Qual é a diferença entre os problemas do litoral e os do interior?', options: ['Litoral sofre sobrecarga e saturação; interior sofre abandono e perda de serviços', 'Ambos sofrem excesso de população', 'Ambos sofrem falta de habitação por excesso de jovens', 'Não existem diferenças'], answer: 0, explanation: 'São duas faces do mesmo desequilíbrio territorial.' },
            { q: 'Porque se diz que o interior tem recursos subaproveitados?', options: ['Porque terras férteis, florestas, património e espaço ficam sem utilização produtiva', 'Porque não existem recursos naturais no interior', 'Porque está totalmente urbanizado', 'Porque tem excesso de população ativa'], answer: 0, explanation: 'Há potencial agrícola, florestal, energético e turístico por valorizar.' },
            { q: 'Que indicador demográfico tende a ser muito elevado nos concelhos do interior?', options: ['Índice de envelhecimento', 'Taxa de natalidade', 'Densidade populacional', 'Saldo natural positivo'], answer: 0, explanation: 'A proporção de idosos face aos jovens é muito alta devido à saída de população jovem.' },
            { q: 'Relacionar assimetrias com capacidade de carga implica reconhecer que:', options: ['Tanto a concentração excessiva como o esvaziamento prejudicam a sustentabilidade', 'Só o excesso de população é um problema', 'O despovoamento resolve todos os problemas ambientais', 'A distribuição atual é equilibrada'], answer: 0, explanation: 'A sustentabilidade exige equilíbrio territorial em todo o país.' }
          ]
        }
      ]
    },
    {
      id: 'ga261211-g3',
      label: 'Objetivo 3 · Coesão e ordenamento do território',
      quizzes: [
        {
          id: 'ga261211-q08',
          title: 'Quiz 08 · Coesão territorial vs. ordenamento do território',
          questions: [
            { q: 'Qual é o objetivo principal da coesão territorial?', options: ['Reduzir desigualdades económicas e sociais entre regiões', 'Concentrar todos os investimentos em Lisboa', 'Aumentar as diferenças entre litoral e interior', 'Eliminar as autarquias locais'], answer: 0, explanation: 'A coesão territorial procura assegurar igualdade de oportunidades em todo o território.' },
            { q: 'O que é o ordenamento do território?', options: ['Planeamento e gestão equilibrada da ocupação e do uso do solo', 'Contagem da população nos Censos', 'Cobrança de impostos sobre o consumo', 'Abertura livre de construção em áreas protegidas'], answer: 0, explanation: 'Organiza onde e como se instalam habitações, indústrias, infraestruturas e áreas protegidas.' },
            { q: 'Qual é o principal instrumento municipal de ordenamento do território em Portugal?', options: ['Plano Diretor Municipal (PDM)', 'Código da Estrada', 'Orçamento das Famílias', 'Boletim Meteorológico'], answer: 0, explanation: 'O PDM define o uso do solo e as regras de ocupação em cada município.' },
            { q: 'Como se articulam a coesão territorial e o ordenamento do território?', options: ['Complementam-se para promover um desenvolvimento mais equilibrado e sustentável', 'São políticas contraditórias', 'Só se aplicam às Regiões Autónomas', 'Substituem a necessidade de serviços públicos'], answer: 0, explanation: 'Enquanto a coesão reduz disparidades, o ordenamento garante uso sustentável do espaço.' },
            { q: 'Os fundos europeus (como o FEDER e o Fundo de Coesão) apoiam:', options: ['Projetos de desenvolvimento regional e coesão territorial', 'Apenas o encerramento de empresas', 'Apenas a emigração de jovens', 'A destruição de infraestruturas'], answer: 0, explanation: 'A política regional da UE financia infraestruturas, inovação e convergência regional.' },
            { q: 'No esquema das págs. 74–75, as medidas de coesão e ordenamento surgem como resposta a quê?', options: ['Às assimetrias regionais e aos padrões que comprometem a capacidade de carga', 'Ao excesso de chuva no Norte', 'À localização de Portugal na Europa', 'Ao número de ilhas dos Açores'], answer: 0, explanation: 'As medidas visam corrigir os desequilíbrios demográficos e territoriais.' },
            { q: 'Qual destas ações pertence ao ordenamento do território?', options: ['Definir zonas de proteção costeira e áreas de construção urbana no PDM', 'Aumentar o preço dos combustíveis', 'Reduzir o número de médicos no interior', 'Encerrar linhas ferroviárias'], answer: 0, explanation: 'Regular o uso do solo e proteger áreas sensíveis é função do ordenamento.' },
            { q: 'O reforço das cidades médias do interior (ex.: Vila Real, Viseu, Castelo Branco, Évora) visa:', options: ['Criar polos regionais capazes de fixar população e serviços', 'Aumentar a bipolarização em Lisboa e Porto', 'Esvaziar as capitais de distrito', 'Eliminar o comércio local'], answer: 0, explanation: 'Cidades médias dinâmicas funcionam como âncoras de desenvolvimento regional.' },
            { q: 'O que significa descentralização de serviços públicos?', options: ['Transferir competências e instalar serviços fora dos grandes centros litorais', 'Concentrar todos os ministérios num único edifício em Lisboa', 'Privatizar todas as escolas', 'Fechar serviços nas vilas do interior'], answer: 0, explanation: 'Aproxima o Estado dos cidadãos e cria emprego qualificado no interior.' },
            { q: 'Porque é importante a gestão florestal ordenada no interior?', options: ['Previne incêndios rurais e valoriza economicamente a floresta', 'Aumenta o abandono das terras', 'Impede o turismo de natureza', 'Acelera o despovoamento'], answer: 0, explanation: 'Florestas geridas protegem populações e geram rendimento sustentável.' }
          ]
        },
        {
          id: 'ga261211-q09',
          title: 'Quiz 09 · Selecionar medidas para fixar população',
          questions: [
            { q: 'Que medida fiscal ajuda a atrair empresas para o interior?', options: ['Redução de impostos (ex.: IRC mais baixo) para empresas instaladas em territórios de baixa densidade', 'Aumento de impostos no interior', 'Cobrança de taxas extra a quem cria emprego rural', 'Proibição de investimento estrangeiro'], answer: 0, explanation: 'Benefícios fiscais compensam custos de localização e estimulam o investimento.' },
            { q: 'Como pode o teletrabalho contribuir para atenuar as assimetrias regionais?', options: ['Permite trabalhar para empresas do litoral ou do estrangeiro vivendo no interior', 'Obriga todos os trabalhadores a viver em Lisboa', 'Elimina a necessidade de internet', 'Aumenta os movimentos pendulares diários'], answer: 0, explanation: 'Com boa conectividade digital, o teletrabalho facilita a fixação fora das metrópoles.' },
            { q: 'Que infraestrutura digital é indispensável para atrair jovens e empresas ao interior?', options: ['Cobertura de banda larga (fibra ótica) e rede 5G', 'Apenas telefones fixos analógicos', 'Televisão por antena tradicional', 'Ausência de rede móvel'], answer: 0, explanation: 'A conectividade digital é hoje condição básica para trabalho, estudo e negócios.' },
            { q: 'Que medida na área da habitação incentiva a fixação de jovens no interior?', options: ['Apoios ao arrendamento jovem e à reabilitação de casas degradadas', 'Aumento das rendas nas aldeias', 'Demolição de centros históricos', 'Proibição de reabilitação urbana'], answer: 0, explanation: 'Habitação acessível e reabilitada é um forte atrativo face aos preços do litoral.' },
            { q: 'Qual destas medidas valoriza os recursos endógenos do interior?', options: ['Apoio a produtos regionais certificados (DOP/IGP) e turismo de natureza', 'Abandono da agricultura tradicional', 'Substituição de toda a paisagem por betão', 'Encerramento de parques naturais'], answer: 0, explanation: 'Produtos locais de qualidade e turismo sustentável criam riqueza sem degradar o território.' },
            { q: 'Porque é decisivo manter escolas e centros de saúde abertos no interior?', options: ['Porque as famílias só se fixam se tiverem acesso garantido a educação e saúde', 'Porque aumentam a poluição', 'Porque impedem o teletrabalho', 'Porque servem apenas para turistas'], answer: 0, explanation: 'Serviços públicos de proximidade são condição essencial para a qualidade de vida.' },
            { q: 'Na mobilidade, que medida melhora a atratividade dos concelhos de baixa densidade?', options: ['Modernização ferroviária e sistemas de transporte público flexível (a pedido)', 'Supressão de todas as carreiras de autocarro', 'Aumento das portagens no interior', 'Encerramento de estações de comboio'], answer: 0, explanation: 'Transportes eficientes reduzem o isolamento e ligam o interior aos polos regionais.' },
            { q: 'A instalação de institutos politécnicos e centros de investigação no interior permite:', options: ['Reter jovens, qualificar a população e ligar ciência às empresas locais', 'Aumentar o êxodo rural', 'Reduzir o nível de escolaridade', 'Concentrar mais estudantes em Lisboa'], answer: 0, explanation: 'O ensino superior regional dinamiza a economia e a demografia local.' },
            { q: 'Qual destas medidas é INADEQUADA para combater o despovoamento do interior?', options: ['Concentrar todo o investimento público nas áreas metropolitanas', 'Criar incentivos fiscais para empresas no interior', 'Expandir a fibra ótica a todas as freguesias', 'Apoiar o empreendedorismo jovem rural'], answer: 0, explanation: 'Concentrar o investimento nas metrópoles agravaria ainda mais a bipolarização.' },
            { q: 'Que papel têm as autarquias (municípios e juntas de freguesia) na coesão territorial?', options: ['Promover habitação, serviços de proximidade, parques empresariais e apoio social', 'Definir a política monetária europeia', 'Controlar o clima regional', 'Impedir a chegada de novos residentes'], answer: 0, explanation: 'O poder local conhece as necessidades do território e executa medidas de proximidade.' }
          ]
        },
        {
          id: 'ga261211-q10',
          title: 'Quiz 10 · Simulado misto da micro-avaliação',
          questions: [
            { q: 'Qual é o trio de padrões que marca a distribuição da população portuguesa?', options: ['Litoralização, bipolarização e despovoamento do interior', 'Desertificação costeira, homogeneidade e êxodo urbano', 'Ruralização, dispersão uniforme e natalidade alta', 'Bipolarização interior, isolamento costeiro e rejuvenescimento'], answer: 0, explanation: 'São os três padrões estruturais destacados na pág. 74 do manual.' },
            { q: 'Que par reúne um fator natural atrativo e um fator humano atrativo?', options: ['Clima ameno e oferta diversificada de emprego', 'Relevo montanhoso e desemprego', 'Solos pobres e encerramento de escolas', 'Seca severa e isolamento'], answer: 0, explanation: 'Clima ameno é natural atrativo; emprego diversificado é humano atrativo.' },
            { q: 'Se uma área metropolitana ultrapassa a sua capacidade de carga humana, observa-se:', options: ['Pressão imobiliária, trânsito congestionado e saturação de serviços', 'Abandono florestal por falta de gente', 'Diminuição da procura de habitação', 'Encerramento de hospitais por falta de utentes'], answer: 0, explanation: 'A sobrecarga urbana afeta habitação, mobilidade, ambiente e serviços.' },
            { q: 'Qual é o principal contraste territorial nas Regiões Autónomas?', options: ['Litoral de baixa altitude densamente povoado vs. interior montanhoso pouco povoado', 'Interior plano mais povoado do que a costa', 'Ausência de povoamento costeiro', 'Distribuição perfeitamente uniforme'], answer: 0, explanation: 'O relevo vulcânico acidentado concentra a população junto à costa.' },
            { q: 'Uma família decide sair de uma aldeia do interior por falta de emprego e de escola aberta. Trata-se de:', options: ['Fatores humanos repulsivos', 'Fatores naturais atrativos', 'Medidas de coesão territorial', 'Sobrecarga costeira'], answer: 0, explanation: 'Emprego e equipamentos educativos são fatores humanos; a sua ausência atua como repulsiva.' },
            { q: 'Qual é a combinação de medidas mais eficaz para fixar jovens no interior?', options: ['Emprego/teletrabalho, fibra ótica, habitação acessível e serviços públicos de qualidade', 'Apenas cartazes turísticos', 'Aumento de impostos locais e fecho de escolas', 'Construção exclusiva nas áreas metropolitanas'], answer: 0, explanation: 'Fixar população exige uma abordagem integrada de emprego, habitação, acessibilidade e serviços.' },
            { q: 'Porque é que o ordenamento do território também é urgente no litoral?', options: ['Para conter a expansão urbana desordenada e proteger áreas sensíveis e costeiras', 'Porque não vive ninguém no litoral', 'Para incentivar a construção sobre dunas', 'Para eliminar espaços verdes urbanos'], answer: 0, explanation: 'No litoral, o ordenamento evita a sobrecarga e reduz riscos ambientais e costeiros.' },
            { q: 'Um concelho do Alentejo tem 4000 habitantes e 500 km². Qual é a sua densidade populacional?', options: ['8 hab./km²', '80 hab./km²', '125 hab./km²', '20 hab./km²'], answer: 0, explanation: '4000 ÷ 500 = 8 hab./km², valor típico de baixa densidade no interior.' },
            { q: 'Qual é a relação correta entre despovoamento do interior e incêndios rurais?', options: ['O abandono de terras e florestas aumenta a carga combustível e o risco de incêndio', 'O despovoamento elimina os incêndios', 'Não existe qualquer relação', 'Os incêndios ocorrem apenas nos centros urbanos'], answer: 0, explanation: 'A gestão ativa do território pela população rural ajuda a prevenir grandes incêndios.' },
            { q: 'Qual é a finalidade última das medidas de coesão e ordenamento do território?', options: ['Corrigir assimetrias regionais e respeitar a capacidade de carga humana em todo o país', 'Acentuar a concentração em Lisboa e no Porto', 'Substituir o litoral pelo interior', 'Impedir qualquer mobilidade interna'], answer: 0, explanation: 'Procuram um país mais equilibrado, sustentável e com qualidade de vida em todas as regiões.' }
          ]
        }
      ]
    }
  ]
};
