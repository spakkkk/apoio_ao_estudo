window.MAT_AFIM_CONFIG = {
  progressKey: 'mathematics20261207',
  subjectName: 'Matemática A',
  title: 'Função afim, representação gráfica, zeros e sinal',
  subtitle: '10.º ano · Micro-Avaliação de 7 de dezembro (13:15–14:05 · 50 min)',
  pdfPath: 'MatematicaA_Guia_Funcao_Afim.pdf',
  lessons: [
    {
      id: 'ma261207-01',
      title: '1 · Função afim: f(x) = mx + b, declive, ordenada na origem e casos particulares',
      html: '<p>Uma <strong>função afim</strong> tem expressão <strong>f(x) = mx + b</strong> (m, b ∈ ℝ).</p><ul><li><strong>m (declive):</strong> m &gt; 0 crescente (sobe), m &lt; 0 decrescente (desce), m = 0 constante (horizontal).</li><li><strong>b (ordenada na origem):</strong> ponto onde a reta corta Oy → <strong>(0, b)</strong>.</li><li><strong>Função linear:</strong> b = 0 → f(x) = mx (passa na origem, proporcionalidade direta).</li><li><strong>Função constante:</strong> m = 0 → f(x) = b (reta horizontal).</li></ul>'
    },
    {
      id: 'ma261207-02',
      title: '2 · Representação gráfica, declive por 2 pontos e retas paralelas',
      html: '<p>O gráfico de qualquer função afim é uma <strong>reta</strong>. Bastam <strong>2 pontos</strong> para a traçar: marca (0, b) e calcula outro ponto simples.</p><p><strong>Dados A(x₁, y₁) e B(x₂, y₂):</strong> calcula <strong>m = (y₂ − y₁) / (x₂ − x₁)</strong> e substitui um ponto em y = mx + b para descobrir b.</p><p><strong>Retas paralelas:</strong> têm exatamente o <strong>mesmo declive</strong> (m₁ = m₂).</p>'
    },
    {
      id: 'ma261207-03',
      title: '3 · Zeros de uma função afim',
      html: '<p>O <strong>zero</strong> de f é o valor de x tal que <strong>f(x) = 0</strong> (ponto (x₀, 0) onde a reta corta Ox).</p><p>Para m ≠ 0: <strong>mx + b = 0 ⇔ x = −b / m</strong>. Se m = 0 e b ≠ 0 (constante não nula), <strong>não tem zeros</strong>. Se f(x) = 0, todos os reais são zeros.</p>'
    },
    {
      id: 'ma261207-04',
      title: '4 · Sinal de uma função afim (quadro de sinal e inequações)',
      html: '<p>Com zero x₀ = −b/m:</p><ul><li><strong>m &gt; 0 (crescente):</strong> negativa (−) em ]−∞, x₀[, nula em x₀, positiva (+) em ]x₀, +∞[.</li><li><strong>m &lt; 0 (decrescente):</strong> positiva (+) em ]−∞, x₀[, nula em x₀, negativa (−) em ]x₀, +∞[.</li></ul><p><strong>Armadilha clássica:</strong> ao dividir uma inequação por um número negativo, o sinal da desigualdade inverte-se!</p>'
    }
  ],
  groups: [
    {
      id: 'funcao-afim',
      label: 'Quizzes de Função Afim, Gráficos, Zeros e Sinal (10 quizzes · 7 perguntas cada)',
      quizzes: [
        {
          id: 'ma261207-q01',
          title: '01 · Identificar declive (m) e ordenada na origem (b)',
          questions: [
            { q: 'Na função f(x) = −3x + 5, qual é o declive e a ordenada na origem?', options: ['m = 5 e b = −3', 'm = −3 e b = 5', 'm = 3 e b = 5', 'm = −3 e b = −5'], answer: 1, explanation: 'Em f(x) = mx + b, m = −3 e b = 5.' },
            { q: 'Qual das seguintes funções é uma função linear?', options: ['f(x) = 2x + 1', 'g(x) = 7', 'h(x) = −4x', 'p(x) = x²'], answer: 2, explanation: 'Função linear tem b = 0: h(x) = −4x.' },
            { q: 'A função f(x) = 6 é:', options: ['Crescente', 'Decrescente', 'Constante (m = 0)', 'Não é função afim'], answer: 2, explanation: 'f(x) = 0x + 6 tem declive m = 0, logo é constante.' },
            { q: 'Em f(x) = (4 − 2x) / 2, qual é o declive m?', options: ['−2', '2', '−1', '4'], answer: 2, explanation: 'f(x) = 2 − x = −1x + 2, logo m = −1.' },
            { q: 'Qual é a ordenada na origem de g(x) = 7x?', options: ['7', '1', '0', '−7'], answer: 2, explanation: 'g(x) = 7x + 0, portanto b = 0.' },
            { q: 'Em h(x) = 9 − 4x, qual é o valor de m e de b?', options: ['m = 9, b = −4', 'm = −4, b = 9', 'm = 4, b = 9', 'm = −9, b = 4'], answer: 1, explanation: 'h(x) = −4x + 9, logo m = −4 e b = 9.' },
            { q: 'Qual das expressões NÃO representa uma função afim?', options: ['f(x) = x/3 + 1', 'g(x) = −2', 'h(x) = 3/x + 1', 'p(x) = 0'], answer: 2, explanation: 'Em h(x) = 3/x + 1, x está no denominador (não é da forma mx + b).' }
          ]
        },
        {
          id: 'ma261207-q02',
          title: '02 · Monotonia e casos particulares',
          questions: [
            { q: 'Para que valores de k a função f(x) = (k − 2)x + 1 é estritamente crescente?', options: ['k > 2', 'k < 2', 'k = 2', 'k > 0'], answer: 0, explanation: 'Crescente quando m > 0 ⇔ k − 2 > 0 ⇔ k > 2.' },
            { q: 'Para que valor de k a função g(x) = (3k + 6)x − 4 é constante?', options: ['k = 2', 'k = −2', 'k = 0', 'k = 4'], answer: 1, explanation: 'Constante quando m = 0 ⇔ 3k + 6 = 0 ⇔ k = −2.' },
            { q: 'Se uma reta passa na origem (0, 0), então:', options: ['m = 0', 'b = 0', 'm = 1', 'b = 1'], answer: 1, explanation: 'f(0) = 0 ⇒ b = 0.' },
            { q: 'Entre f(x) = 2x + 1 e g(x) = −5x + 1, qual é decrescente?', options: ['f', 'g', 'Ambas', 'Nenhuma'], answer: 1, explanation: 'g tem m = −5 < 0, logo é decrescente.' },
            { q: 'Para que valores de a a função f(x) = (4 − 2a)x + 3 é decrescente?', options: ['a > 2', 'a < 2', 'a = 2', 'a > −2'], answer: 0, explanation: '4 − 2a < 0 ⇔ −2a < −4 ⇔ a > 2.' },
            { q: 'Se f(x) = 3x + (k − 5) é uma função linear, quanto vale k?', options: ['−5', '0', '5', '3'], answer: 2, explanation: 'Linear ⇒ b = 0 ⇔ k − 5 = 0 ⇔ k = 5.' },
            { q: 'Qual destas retas é mais inclinada (mais próxima da vertical)?', options: ['y = 0,5x + 1', 'y = 2x − 3', 'y = −5x + 2', 'y = x + 10'], answer: 2, explanation: 'Quanto maior |m|, maior a inclinação; |−5| = 5 é o maior.' }
          ]
        },
        {
          id: 'ma261207-q03',
          title: '03 · Representação gráfica e pontos da reta',
          questions: [
            { q: 'Em que ponto a reta y = 4x − 7 interseta o eixo Oy?', options: ['(−7, 0)', '(0, −7)', '(0, 4)', '(4, −7)'], answer: 1, explanation: 'No eixo Oy, x = 0 ⇒ y = −7, ponto (0, −7).' },
            { q: 'O ponto P(2, 5) pertence ao gráfico de f(x) = 3x − 1?', options: ['Sim, porque f(2) = 5', 'Não, porque f(2) = 7', 'Não, porque f(5) = 2', 'Sim, porque 2 + 3 = 5'], answer: 0, explanation: 'f(2) = 3(2) − 1 = 5.' },
            { q: 'Qual é a ordenada do ponto de abcissa −1 na reta y = −2x + 3?', options: ['1', '5', '−5', '−1'], answer: 1, explanation: 'y = −2(−1) + 3 = 5.' },
            { q: 'Duas retas y = 2x + 3 e y = 2x − 9 são:', options: ['Concorrentes', 'Coincidentes', 'Estritamente paralelas', 'Perpendiculares'], answer: 2, explanation: 'Mesmo declive (m = 2) e ordenadas na origem diferentes.' },
            { q: 'Se o ponto (k, 11) pertence à reta y = 2x + 3, qual é o valor de k?', options: ['4', '7', '14', '−4'], answer: 0, explanation: '2k + 3 = 11 ⇔ 2k = 8 ⇔ k = 4.' },
            { q: 'Qual é a imagem de −3 pela função f(x) = −x + 4?', options: ['1', '7', '−7', '−1'], answer: 1, explanation: 'f(−3) = −(−3) + 4 = 3 + 4 = 7.' },
            { q: 'Qual é o objeto cuja imagem por f(x) = 5x − 2 é 13?', options: ['2', '3', '−3', '63'], answer: 1, explanation: '5x − 2 = 13 ⇔ 5x = 15 ⇔ x = 3.' }
          ]
        },
        {
          id: 'ma261207-q04',
          title: '04 · Determinar f(x) = mx + b dados 2 pontos',
          questions: [
            { q: 'Qual é o declive da reta que passa por A(1, 3) e B(4, 9)?', options: ['2', '3', '1/2', '6'], answer: 0, explanation: 'm = (9 − 3) / (4 − 1) = 6/3 = 2.' },
            { q: 'Qual é a expressão da função afim cujo gráfico passa por (0, 4) e (2, 10)?', options: ['f(x) = 3x + 4', 'f(x) = 4x + 3', 'f(x) = 6x + 4', 'f(x) = 3x − 4'], answer: 0, explanation: 'b = 4 e m = (10 − 4)/(2 − 0) = 3.' },
            { q: 'Uma reta tem declive −2 e passa por (3, 1). Qual é b?', options: ['7', '−5', '5', '−7'], answer: 0, explanation: '1 = −2(3) + b ⇔ b = 7.' },
            { q: 'Qual é o declive da reta que passa por (−1, 5) e (3, 5)?', options: ['5', '4', '0', 'Indefinido'], answer: 2, explanation: 'm = (5 − 5)/(3 − (−1)) = 0 (reta horizontal).' },
            { q: 'Qual é o declive da reta que passa por (−2, 8) e (2, 0)?', options: ['2', '−2', '4', '−4'], answer: 1, explanation: 'm = (0 − 8)/(2 − (−2)) = −8/4 = −2.' },
            { q: 'Se f(1) = 2 e f(3) = 8, qual é f(x)?', options: ['f(x) = 3x − 1', 'f(x) = 3x + 1', 'f(x) = 2x', 'f(x) = 6x − 4'], answer: 0, explanation: 'm = (8 − 2)/(3 − 1) = 3; 2 = 3(1) + b ⇒ b = −1.' },
            { q: 'A reta paralela a y = 4x − 1 que passa na origem tem equação:', options: ['y = 4x − 1', 'y = 4x', 'y = −4x', 'y = x + 4'], answer: 1, explanation: 'Paralela ⇒ m = 4; passa na origem ⇒ b = 0.' }
          ]
        },
        {
          id: 'ma261207-q05',
          title: '05 · Calcular zeros de funções afins',
          questions: [
            { q: 'Qual é o zero de f(x) = 3x − 12?', options: ['−4', '4', '12', '3'], answer: 1, explanation: '3x − 12 = 0 ⇔ x = 4.' },
            { q: 'Qual é o zero de g(x) = −2x + 7?', options: ['−7/2', '7/2', '2/7', '−2/7'], answer: 1, explanation: '−2x + 7 = 0 ⇔ x = 7/2.' },
            { q: 'Em que ponto a reta y = 5x + 15 interseta o eixo Ox?', options: ['(0, 15)', '(3, 0)', '(−3, 0)', '(−15, 0)'], answer: 2, explanation: '5x + 15 = 0 ⇔ x = −3 → (−3, 0).' },
            { q: 'Quantos zeros tem a função constante f(x) = −4?', options: ['1 zero', 'Nenhum zero', 'Infinitos zeros', 'Depende de x'], answer: 1, explanation: '−4 = 0 é impossível.' },
            { q: 'Qual é o zero de h(x) = −4x − 20?', options: ['5', '−5', '4', '−20'], answer: 1, explanation: '−4x − 20 = 0 ⇔ −4x = 20 ⇔ x = −5.' },
            { q: 'Qual é o zero de p(x) = 7x?', options: ['7', '−7', '0', 'Não tem'], answer: 2, explanation: '7x = 0 ⇔ x = 0.' },
            { q: 'A função nula f(x) = 0 tem:', options: ['Nenhum zero', 'Apenas o zero x = 0', 'Todos os números reais como zeros', 'Dois zeros'], answer: 2, explanation: 'f(x) = 0 verifica-se para qualquer x ∈ ℝ.' }
          ]
        },
        {
          id: 'ma261207-q06',
          title: '06 · Zeros com frações e parâmetros',
          questions: [
            { q: 'Qual é o zero de f(x) = (1/2)x − 3?', options: ['3/2', '6', '−6', '−3/2'], answer: 1, explanation: '(1/2)x = 3 ⇔ x = 6.' },
            { q: 'Se o zero de f(x) = 2x + b é x = −5, quanto vale b?', options: ['10', '−10', '5', '−5'], answer: 0, explanation: '2(−5) + b = 0 ⇔ b = 10.' },
            { q: 'Se f(x) = mx − 8 tem zero x = 2, qual é o declive m?', options: ['−4', '4', '16', '2'], answer: 1, explanation: '2m − 8 = 0 ⇔ m = 4.' },
            { q: 'Qual é o zero de f(x) = −(3/4)x?', options: ['−3/4', '3/4', '0', 'Não tem'], answer: 2, explanation: 'Função linear (m ≠ 0) tem zero x = 0.' },
            { q: 'Qual é o zero de g(x) = (2/3)x + 4?', options: ['6', '−6', '−8/3', '8/3'], answer: 1, explanation: '(2/3)x = −4 ⇔ 2x = −12 ⇔ x = −6.' },
            { q: 'Se a reta corta Ox em (4, 0) e Oy em (0, 8), qual é o seu declive?', options: ['2', '−2', '1/2', '−1/2'], answer: 1, explanation: 'm = (8 − 0)/(0 − 4) = −2.' },
            { q: 'Para que valor de k a função f(x) = 3x + (k − 1) tem zero x = 2?', options: ['−5', '5', '−6', '7'], answer: 0, explanation: '3(2) + k − 1 = 0 ⇔ 5 + k = 0 ⇔ k = −5.' }
          ]
        },
        {
          id: 'ma261207-q07',
          title: '07 · Sinal de função afim crescente (m > 0)',
          questions: [
            { q: 'Para f(x) = 2x − 6, quando é f(x) > 0?', options: ['x > 3', 'x < 3', 'x > −3', 'x < −3'], answer: 0, explanation: 'Zero x = 3 e m > 0 → positiva à direita: x > 3.' },
            { q: 'Para f(x) = 4x + 8, em que intervalo é f(x) < 0?', options: [']−∞, −2[', ']−2, +∞[', ']−∞, 2[', ']2, +∞['], answer: 0, explanation: 'Zero x = −2 e m > 0 → negativa em ]−∞, −2[.' },
            { q: 'Para f(x) = x − 5, o conjunto-solução de f(x) ≥ 0 é:', options: [']5, +∞[', '[5, +∞[', ']−∞, 5]', ']−∞, 5['], answer: 1, explanation: 'Inclui o zero x = 5: [5, +∞[.' },
            { q: 'Se f é crescente e f(−1) = 0, então f(0) é:', options: ['Positivo', 'Negativo', 'Zero', 'Impossível saber'], answer: 0, explanation: '0 > −1 e f crescente ⇒ f(0) > 0.' },
            { q: 'Para f(x) = 3x − 15, o conjunto-solução de f(x) ≤ 0 é:', options: [']−∞, 5]', '[5, +∞[', ']−∞, 5[', ']−∞, −5]'], answer: 0, explanation: '3x − 15 ≤ 0 ⇔ x ≤ 5 → ]−∞, 5].' },
            { q: 'Se f(x) = 5x + 10, qual é o sinal de f(−3)?', options: ['Positivo', 'Negativo', 'Nulo', 'Indeterminado'], answer: 1, explanation: 'f(−3) = −15 + 10 = −5 < 0 (à esquerda do zero −2).' },
            { q: 'Uma função afim crescente é sempre negativa:', options: ['À direita do seu zero', 'À esquerda do seu zero', 'Em todo o ℝ', 'Apenas para x < 0'], answer: 1, explanation: 'Para m > 0, f(x) < 0 à esquerda do zero x₀.' }
          ]
        },
        {
          id: 'ma261207-q08',
          title: '08 · Sinal de função afim decrescente (m < 0)',
          questions: [
            { q: 'Para f(x) = −3x + 9, quando é f(x) > 0?', options: ['x > 3', 'x < 3', 'x > −3', 'x < −3'], answer: 1, explanation: 'Zero x = 3 e m < 0 → positiva à esquerda: x < 3.' },
            { q: 'Para g(x) = −x − 4, em que intervalo é g(x) < 0?', options: [']−∞, −4[', ']−4, +∞[', ']−∞, 4[', ']4, +∞['], answer: 1, explanation: 'Zero x = −4 e m < 0 → negativa à direita: ]−4, +∞[.' },
            { q: 'Qual é o conjunto-solução de −2x + 10 ≤ 0?', options: [']−∞, 5]', '[5, +∞[', ']5, +∞[', '[−5, +∞['], answer: 1, explanation: '−2x ≤ −10 ⇔ x ≥ 5 (inverte o sinal).' },
            { q: 'Se g é decrescente e o seu zero é 2, então g(10) é:', options: ['Positivo', 'Negativo', 'Zero', 'Igual a 2'], answer: 1, explanation: 'À direita do zero, função decrescente é negativa.' },
            { q: 'Para h(x) = −5x + 20, qual é o conjunto-solução de h(x) ≥ 0?', options: ['[4, +∞[', ']−∞, 4]', ']−∞, 4[', '[−4, +∞['], answer: 1, explanation: '−5x ≥ −20 ⇔ x ≤ 4 → ]−∞, 4].' },
            { q: 'Se f(x) = −4x + 12, qual é o sinal de f(1)?', options: ['Positivo', 'Negativo', 'Nulo', 'Igual a 12'], answer: 0, explanation: 'f(1) = −4 + 12 = 8 > 0 (à esquerda do zero 3).' },
            { q: 'Ao resolver −x + 3 > 0, obtém-se:', options: ['x > 3', 'x < 3', 'x > −3', 'x < −3'], answer: 1, explanation: '−x > −3 ⇔ x < 3.' }
          ]
        },
        {
          id: 'ma261207-q09',
          title: '09 · Ler gráficos e problemas do dia a dia',
          questions: [
            { q: 'Um tarifário custa 5€ fixos + 0,20€ por minuto. Qual é a função custo C(x)?', options: ['C(x) = 5x + 0,20', 'C(x) = 0,20x + 5', 'C(x) = 5,20x', 'C(x) = 0,20x − 5'], answer: 1, explanation: 'Declive 0,20 e ordenada na origem 5.' },
            { q: 'Um reservatório tem 100 L e perde 4 L/min: V(t) = 100 − 4t. Quando fica vazio?', options: ['20 min', '25 min', '40 min', '100 min'], answer: 1, explanation: '100 − 4t = 0 ⇔ t = 25 min.' },
            { q: 'Uma reta passa em (0, −3) e (3, 0). Qual é a sua expressão?', options: ['y = x − 3', 'y = −x − 3', 'y = 3x − 3', 'y = x + 3'], answer: 0, explanation: 'b = −3 e m = 3/3 = 1 → y = x − 3.' },
            { q: 'Para a reta y = x − 3, onde está o gráfico acima do eixo Ox?', options: ['x > 3', 'x < 3', 'x > −3', 'Em todo o ℝ'], answer: 0, explanation: 'Acima de Ox significa y > 0 ⇔ x > 3.' },
            { q: 'Um táxi cobra 3,50€ iniciais + 0,80€/km. Quanto custa uma viagem de 10 km?', options: ['8,00€', '11,50€', '35,80€', '12,30€'], answer: 1, explanation: 'C(10) = 0,80 × 10 + 3,50 = 11,50€.' },
            { q: 'A temperatura T(h) = −2h + 14 (em °C) é negativa (abaixo de zero) para:', options: ['h < 7', 'h > 7', 'h = 7', 'h > 14'], answer: 1, explanation: '−2h + 14 < 0 ⇔ −2h < −14 ⇔ h > 7.' },
            { q: 'O lucro L(x) = 15x − 300 passa a ser positivo a partir de quantas unidades?', options: ['Mais de 15', 'Mais de 20', 'Menos de 20', 'Exatamente 15'], answer: 1, explanation: '15x − 300 > 0 ⇔ x > 20.' }
          ]
        },
        {
          id: 'ma261207-q10',
          title: '10 · Simulado misto (pronto para a micro-avaliação!)',
          questions: [
            { q: 'A reta que passa em (1, 4) e é paralela a y = −2x + 9 tem expressão:', options: ['y = −2x + 6', 'y = −2x + 2', 'y = 2x + 2', 'y = −2x + 9'], answer: 0, explanation: 'm = −2; 4 = −2(1) + b ⇒ b = 6.' },
            { q: 'Qual é o zero de f(x) = −2x + 6?', options: ['−3', '3', '6', '−6'], answer: 1, explanation: '−2x + 6 = 0 ⇔ x = 3.' },
            { q: 'Para f(x) = −2x + 6, qual é o sinal de f(x) em ]3, +∞[?', options: ['Positivo', 'Negativo', 'Nulo', 'Muda de sinal'], answer: 1, explanation: 'm = −2 < 0 ⇒ negativa à direita do zero 3.' },
            { q: 'Se uma função afim tem f(x) < 0 para todo o x ∈ ℝ, então:', options: ['m < 0 e b < 0', 'm = 0 e b < 0', 'm > 0 e b < 0', 'É impossível'], answer: 1, explanation: 'Só função constante negativa (m = 0, b < 0) é sempre negativa.' },
            { q: 'Qual é o ponto de interseção de f(x) = 2x − 1 com g(x) = −x + 5?', options: ['(2, 3)', '(3, 2)', '(1, 4)', '(2, 5)'], answer: 0, explanation: '2x − 1 = −x + 5 ⇔ 3x = 6 ⇔ x = 2; y = 2(2) − 1 = 3.' },
            { q: 'Qual é a ordenada na origem da reta que passa por (2, 7) e (4, 13)?', options: ['1', '3', '−1', '5'], answer: 0, explanation: 'm = (13 − 7)/(4 − 2) = 3; 7 = 3(2) + b ⇒ b = 1.' },
            { q: 'Para g(x) = 3x + 1, o conjunto-solução de g(x) > 0 é:', options: [']−1/3, +∞[', ']1/3, +∞[', ']−∞, −1/3[', '[−1/3, +∞['], answer: 0, explanation: '3x + 1 > 0 ⇔ x > −1/3 → ]−1/3, +∞[.' }
          ]
        }
      ]
    }
  ]
};
window.MAT_AFIM_CONFIG.quizzes = window.MAT_AFIM_CONFIG.groups.flatMap(g => g.quizzes);
