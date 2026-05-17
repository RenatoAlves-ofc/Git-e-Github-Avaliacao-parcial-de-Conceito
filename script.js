/**
 * CYBER-TERMINAL CALCULATOR — script.js
 * ------------------------------------
 * Responsabilidades:
 *  1. capturarClique()  → lê qual botão foi clicado
 *  2. calcularResultado() → avalia a expressão matemática
 *  3. limparVisor()     → reseta o estado da calculadora
 */

// ─── REFERÊNCIA AO DISPLAY ───────────────────────────────────────────────────
// Seleciona o elemento <output id="display"> do HTML
const display = document.getElementById('display');

// ─── ESTADO DA CALCULADORA ───────────────────────────────────────────────────
// Guarda a expressão que o usuário está construindo
let expressao = '';

// Indica se o último evento foi um cálculo (para resetar na próxima entrada)
let resultadoExibido = false;

// ─── 1. CAPTURAR CLIQUES ─────────────────────────────────────────────────────
/**
 * Adiciona um único ouvinte de evento no teclado inteiro (Event Delegation).
 * Em vez de escutar cada botão separadamente, escutamos o contêiner ".keyboard".
 * Quando qualquer botão é clicado, o evento "sobe" até o contêiner.
 */
document.querySelector('.keyboard').addEventListener('click', function (evento) {
  // Encontra o botão mais próximo ao elemento que foi clicado
  const botaoClicado = evento.target.closest('.btn');

  // Se o clique não foi em um botão, ignora
  if (!botaoClicado) return;

  // Lê o atributo data-action para saber o tipo de ação
  const acao  = botaoClicado.dataset.action;

  // Lê o atributo data-value para saber o valor (número ou operador)
  const valor = botaoClicado.dataset.value;

  // Direciona para a função correta com base na ação
  switch (acao) {
    case 'number':
      adicionarNumero(valor);
      break;
    case 'operator':
      adicionarOperador(valor);
      break;
    case 'decimal':
      adicionarDecimal();
      break;
    case 'clear':
      limparVisor();
      break;
    case 'backspace':
      apagarUltimo();
      break;
    case 'calculate':
      calcularResultado();
      break;
  }
});

// ─── 2. ADICIONAR NÚMERO AO DISPLAY ──────────────────────────────────────────
/**
 * Recebe o dígito clicado e o acrescenta à expressão.
 * Se um resultado já estava exibido, começa uma nova expressão.
 */
function adicionarNumero(digito) {
  // Se acabou de calcular, reinicia a expressão com o novo dígito
  if (resultadoExibido) {
    expressao = digito;
    resultadoExibido = false;
  } else {
    // Evita zero(s) à esquerda: ex. "007" vira apenas "7"
    if (expressao === '0') {
      expressao = digito;
    } else {
      expressao += digito;
    }
  }
  atualizarDisplay(expressao);
}

// ─── 3. ADICIONAR OPERADOR ───────────────────────────────────────────────────
/**
 * Acrescenta um operador (+, -, *, /) à expressão.
 * Não permite dois operadores seguidos.
 */
function adicionarOperador(op) {
  // Se não há nada digitado, inicia com 0 e o operador
  if (expressao === '') {
    expressao = '0' + op;
    atualizarDisplay(expressao);
    return;
  }

  // Obtém o último caractere da expressão
  const ultimoChar = expressao.slice(-1);

  // Se o último caractere já é um operador, substitui pelo novo
  const ehOperador = ['+', '-', '*', '/'].includes(ultimoChar);
  if (ehOperador) {
    expressao = expressao.slice(0, -1) + op;
  } else {
    expressao += op;
  }

  resultadoExibido = false;
  atualizarDisplay(expressao);
}

// ─── 4. ADICIONAR PONTO DECIMAL ──────────────────────────────────────────────
/**
 * Adiciona "." somente se o número atual ainda não tiver ponto.
 */
function adicionarDecimal() {
  if (resultadoExibido) {
    expressao = '0.';
    resultadoExibido = false;
    atualizarDisplay(expressao);
    return;
  }

  // Isola a parte numérica atual (após o último operador)
  const partes   = expressao.split(/[\+\-\*\/]/);
  const parteAtual = partes[partes.length - 1];

  // Só adiciona o ponto se o número atual não tiver um
  if (!parteAtual.includes('.')) {
    expressao += expressao === '' ? '0.' : '.';
    atualizarDisplay(expressao);
  }
}

// ─── 5. APAGAR ÚLTIMO CARACTERE ──────────────────────────────────────────────
/**
 * Remove o último dígito ou operador da expressão (backspace).
 */
function apagarUltimo() {
  if (resultadoExibido) {
    limparVisor();
    return;
  }
  expressao = expressao.slice(0, -1);
  atualizarDisplay(expressao || '0');
}

// ─── 6. CALCULAR RESULTADO ───────────────────────────────────────────────────
/**
 * Avalia a expressão matemática e exibe o resultado.
 *
 * Usamos a função eval() aqui por simplicidade didática.
 * Em produção, uma alternativa mais segura seria um parser matemático.
 *
 * Fluxo:
 *  a) Verifica se há expressão para calcular
 *  b) Tenta avaliar com eval()
 *  c) Arredonda para evitar erros de ponto flutuante (ex: 0.1 + 0.2 = 0.30000000004)
 *  d) Exibe o resultado ou uma mensagem de erro
 */
function calcularResultado() {
  // Se não há expressão, não faz nada
  if (expressao === '' || expressao === '0') return;

  try {
    // eval() interpreta a string como código JavaScript e retorna o resultado
    let resultado = eval(expressao);

    // Proteção contra divisão por zero
    if (!isFinite(resultado)) {
      throw new Error('Divisão por zero');
    }

    // Arredonda para no máximo 10 casas decimais para evitar imprecisão de float
    resultado = parseFloat(resultado.toFixed(10));

    // Atualiza a expressão com o resultado para possíveis cálculos encadeados
    expressao = String(resultado);

    // Exibe o resultado no display com animação de flash
    atualizarDisplay(resultado, true);

    // Marca que um resultado foi exibido
    resultadoExibido = true;

  } catch (erro) {
    // Qualquer erro (sintaxe, divisão por zero) exibe "ERRO" no display
    atualizarDisplay('ERRO');
    expressao = '';
    resultadoExibido = true;
  }
}

// ─── 7. LIMPAR O VISOR ───────────────────────────────────────────────────────
/**
 * Reseta completamente o estado da calculadora.
 */
function limparVisor() {
  expressao        = '';
  resultadoExibido = false;
  atualizarDisplay('0');
}

// ─── 8. ATUALIZAR O DISPLAY ──────────────────────────────────────────────────
/**
 * Escreve um valor no elemento <output> do HTML.
 * Se flash=true, dispara animação visual de resultado.
 *
 * @param {string|number} valor  - Texto a exibir
 * @param {boolean}       flash  - Se deve piscar ao mostrar resultado
 */
function atualizarDisplay(valor, flash = false) {
  display.textContent = valor;

  if (flash) {
    // Remove a classe para poder re-adicionar (resetar a animação)
    display.classList.remove('flash');
    // Força o browser a "ver" a remoção antes de adicionar de novo
    void display.offsetWidth;
    display.classList.add('flash');
  }
}

// ─── SUPORTE A TECLADO FÍSICO ────────────────────────────────────────────────
/**
 * Permite usar o teclado físico para operar a calculadora.
 * Melhora a experiência do usuário em desktops.
 */
document.addEventListener('keydown', function (evento) {
  const tecla = evento.key;

  if (tecla >= '0' && tecla <= '9') {
    adicionarNumero(tecla);
  } else if (['+', '-', '*', '/'].includes(tecla)) {
    adicionarOperador(tecla);
  } else if (tecla === '.' || tecla === ',') {
    adicionarDecimal();
  } else if (tecla === 'Enter' || tecla === '=') {
    calcularResultado();
  } else if (tecla === 'Backspace') {
    apagarUltimo();
  } else if (tecla === 'Escape' || tecla === 'Delete') {
    limparVisor();
  }
});
