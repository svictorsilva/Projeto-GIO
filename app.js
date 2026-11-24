// Trocar de tela
const botoes = document.querySelectorAll('.menu button');
const telas = document.querySelectorAll('.tela');

function irParaTela(nome) {
  botoes.forEach(b => b.classList.toggle('ativo', b.dataset.tela === nome));
  telas.forEach(t => t.classList.toggle('ativa', t.id === nome));
  if (nome === 'inicio') desenharInicio(); // atualiza os dados ao voltar
  window.scrollTo(0, 0);
}

botoes.forEach(botao => {
  botao.addEventListener('click', () => irParaTela(botao.dataset.tela));
});

// ===== AGENDA =====

// Compromissos que aparecem na primeira vez que o app abre.
// A chave é a data: ano-mês-dia
const compromissosPadrao = {
  '2026-11-05': [{ id: 1, hora: '10:00', titulo: 'Reunião' }],
  '2026-11-12': [{ id: 2, hora: '14:00', titulo: 'Dentista' }],
  '2026-11-19': [
    { id: 3, hora: '15:00', titulo: 'Consulta' },
    { id: 4, hora: '19:00', titulo: 'Ligar para a mãe' }
  ],
  '2026-11-24': [{ id: 5, hora: '09:00', titulo: 'Entrega do relatório' }],
  '2026-11-26': [{ id: 6, hora: '20:00', titulo: 'Jantar com amigas' }]
};

function carregarCompromissos() {
  try {
    const salvo = localStorage.getItem('gio-agenda');
    if (salvo) return JSON.parse(salvo);
  } catch (erro) {
    // se der problema ao ler, começa com os compromissos padrão
  }
  return JSON.parse(JSON.stringify(compromissosPadrao));
}

function salvarCompromissos() {
  localStorage.setItem('gio-agenda', JSON.stringify(compromissos));
}

let compromissos = carregarCompromissos();

const dataHoje = new Date();
let mesVisivel = new Date(dataHoje.getFullYear(), dataHoje.getMonth(), 1);
let diaSelecionado = new Date(dataHoje.getFullYear(), dataHoje.getMonth(), dataHoje.getDate());

const nomesSemana = ['Dom', 'Seg', 'Ter', 'Qua', 'Qui', 'Sex', 'Sáb'];

// Monta a chave de uma data, ex: "2026-11-05"
function chaveData(ano, mes, dia) {
  return `${ano}-${String(mes + 1).padStart(2, '0')}-${String(dia).padStart(2, '0')}`;
}

// Chave do dia que está selecionado agora
function chaveSelecionado() {
  return chaveData(diaSelecionado.getFullYear(), diaSelecionado.getMonth(), diaSelecionado.getDate());
}

function desenharCalendario() {
  const ano = mesVisivel.getFullYear();
  const mes = mesVisivel.getMonth();

  // Título: "Novembro 2026"
  const nomeMes = mesVisivel.toLocaleDateString('pt-BR', { month: 'long' });
  document.getElementById('titulo-mes').textContent =
    nomeMes.charAt(0).toUpperCase() + nomeMes.slice(1) + ' ' + ano;

  const primeiroDiaSemana = new Date(ano, mes, 1).getDay(); // 0 = domingo
  const totalDias = new Date(ano, mes + 1, 0).getDate();

  let html = nomesSemana.map(n => `<span class="dia-semana">${n}</span>`).join('');

  // Espaços vazios antes do dia 1
  for (let i = 0; i < primeiroDiaSemana; i++) html += '<span></span>';

  for (let dia = 1; dia <= totalDias; dia++) {
    const classes = ['dia'];

    if (compromissos[chaveData(ano, mes, dia)]) classes.push('tem');

    const ehHoje = dia === dataHoje.getDate() && mes === dataHoje.getMonth() && ano === dataHoje.getFullYear();
    if (ehHoje) classes.push('hoje');

    const ehSelecionado = dia === diaSelecionado.getDate() && mes === diaSelecionado.getMonth() && ano === diaSelecionado.getFullYear();
    if (ehSelecionado) classes.push('selecionado');

    html += `<button class="${classes.join(' ')}" data-dia="${dia}">${dia}</button>`;
  }

  document.getElementById('calendario').innerHTML = html;
}

function desenharCompromissos() {
  const dia = diaSelecionado.getDate();
  const nomeMes = diaSelecionado.toLocaleDateString('pt-BR', { month: 'long' });

  document.getElementById('titulo-dia').textContent = 'Dia ' + dia;
  document.getElementById('dica-form').textContent = 'Será adicionado ao dia ' + dia + ' de ' + nomeMes;

  // Cópia da lista, ordenada pela hora
  const lista = [...(compromissos[chaveSelecionado()] || [])]
    .sort((a, b) => a.hora.localeCompare(b.hora));

  const caixa = document.getElementById('lista-compromissos');

  if (lista.length === 0) {
    caixa.innerHTML = '<p class="vazio">Nenhum compromisso neste dia.</p>';
    return;
  }

  caixa.innerHTML = lista.map(c => `
    <div class="compromisso">
      <span>${limparTexto(c.titulo)}</span>
      <div class="compromisso-dir">
        <span class="hora">${c.hora}</span>
        <button class="apagar" data-id="${c.id}" aria-label="Apagar compromisso">×</button>
      </div>
    </div>
  `).join('');
}

// Clicar em um dia
document.getElementById('calendario').addEventListener('click', e => {
  const botao = e.target.closest('.dia');
  if (!botao) return;
  diaSelecionado = new Date(mesVisivel.getFullYear(), mesVisivel.getMonth(), Number(botao.dataset.dia));
  desenharCalendario();
  desenharCompromissos();
});

// Trocar de mês
document.getElementById('mes-anterior').addEventListener('click', () => {
  mesVisivel = new Date(mesVisivel.getFullYear(), mesVisivel.getMonth() - 1, 1);
  desenharCalendario();
});
document.getElementById('mes-seguinte').addEventListener('click', () => {
  mesVisivel = new Date(mesVisivel.getFullYear(), mesVisivel.getMonth() + 1, 1);
  desenharCalendario();
});

// Apagar compromisso
document.getElementById('lista-compromissos').addEventListener('click', e => {
  const botao = e.target.closest('.apagar');
  if (!botao) return;

  const chave = chaveSelecionado();
  const restantes = (compromissos[chave] || []).filter(c => c.id !== Number(botao.dataset.id));

  if (restantes.length === 0) {
    delete compromissos[chave]; // sem compromissos, a bolinha some do calendário
  } else {
    compromissos[chave] = restantes;
  }

  salvarCompromissos();
  desenharCalendario();
  desenharCompromissos();
});

// Adicionar compromisso
document.getElementById('form-compromisso').addEventListener('submit', e => {
  e.preventDefault();
  const campoTitulo = document.getElementById('comp-titulo');
  const campoHora = document.getElementById('comp-hora');
  const titulo = campoTitulo.value.trim();
  if (titulo === '' || campoHora.value === '') return;

  const chave = chaveSelecionado();
  if (!compromissos[chave]) compromissos[chave] = [];
  compromissos[chave].push({ id: Date.now(), hora: campoHora.value, titulo: titulo });

  salvarCompromissos();
  campoTitulo.value = '';
  campoHora.value = '';
  desenharCalendario();
  desenharCompromissos();
});

desenharCalendario();
desenharCompromissos();

// ===== JOGO DA MEMÓRIA =====

const simbolos = ['🍊', '🌸', '⭐', '🦋', '🍓', '🌙', '🍀', '💜'];

let cartasJogo = [];   // lista das 16 cartas
let viradas = [];      // posições das cartas viradas agora (no máximo 2)
let travado = false;   // true enquanto espera as cartas erradas desvirarem
let jogadas = 0;
let paresAchados = 0;

// Embaralha uma lista (método Fisher-Yates)
function embaralhar(lista) {
  for (let i = lista.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [lista[i], lista[j]] = [lista[j], lista[i]];
  }
  return lista;
}

function novoJogo() {
  // Cada símbolo aparece duas vezes
  const duplicados = [...simbolos, ...simbolos];
  cartasJogo = embaralhar(duplicados).map(simbolo => ({
    simbolo: simbolo,
    virada: false,
    par: false
  }));
  viradas = [];
  travado = false;
  jogadas = 0;
  paresAchados = 0;
  document.getElementById('msg-jogo').textContent = '';
  desenharJogo();
}

function desenharJogo() {
  document.getElementById('jogadas').textContent = jogadas;
  document.getElementById('pares').textContent = paresAchados + '/' + simbolos.length;

  document.getElementById('tabuleiro').innerHTML = cartasJogo.map((carta, i) => {
    const classes = ['carta'];
    if (carta.virada) classes.push('virada');
    if (carta.par) classes.push('par');
    return `<button class="${classes.join(' ')}" data-i="${i}"><span>${carta.simbolo}</span></button>`;
  }).join('');
}

document.getElementById('tabuleiro').addEventListener('click', e => {
  const botao = e.target.closest('.carta');
  if (!botao || travado) return;

  const i = Number(botao.dataset.i);
  const carta = cartasJogo[i];

  // Ignora cartas que já estão viradas ou já formaram par
  if (carta.virada || carta.par) return;

  carta.virada = true;
  viradas.push(i);
  desenharJogo();

  // Só compara quando há duas cartas viradas
  if (viradas.length < 2) return;

  jogadas++;
  const [a, b] = viradas;

  if (cartasJogo[a].simbolo === cartasJogo[b].simbolo) {
    // Acertou
    cartasJogo[a].par = true;
    cartasJogo[b].par = true;
    cartasJogo[a].virada = false;
    cartasJogo[b].virada = false;
    paresAchados++;
    viradas = [];
    desenharJogo();

    if (paresAchados === simbolos.length) {
      document.getElementById('msg-jogo').textContent =
        'Parabéns! Você terminou em ' + jogadas + ' jogadas 🎉';
    }
  } else {
    // Errou: espera um pouco e desvira as duas
    travado = true;
    desenharJogo();
    setTimeout(() => {
      cartasJogo[a].virada = false;
      cartasJogo[b].virada = false;
      viradas = [];
      travado = false;
      desenharJogo();
    }, 900);
  }
});

document.getElementById('novo-jogo').addEventListener('click', novoJogo);

novoJogo();

// ===== ROTINA =====

const categoriasRotina = ['Estudos', 'Casa', 'Saúde', 'Metas', 'Finanças'];
const gruposRotina = ['Manhã', 'Metas do mês'];

// Tarefas que aparecem na primeira vez que o app abre
const tarefasPadrao = [
  { id: 1, texto: 'Beber água',            grupo: 'Manhã',        categoria: 'Saúde',    feita: true },
  { id: 2, texto: 'Alongar',               grupo: 'Manhã',        categoria: 'Saúde',    feita: true },
  { id: 3, texto: 'Revisar o dia',         grupo: 'Manhã',        categoria: 'Metas',    feita: false },
  { id: 4, texto: 'Ler 2 livros',          grupo: 'Metas do mês', categoria: 'Estudos',  feita: true },
  { id: 5, texto: 'Guardar dinheiro',      grupo: 'Metas do mês', categoria: 'Finanças', feita: false },
  { id: 6, texto: 'Treinar 3x por semana', grupo: 'Metas do mês', categoria: 'Saúde',    feita: false }
];

function carregarTarefas() {
  try {
    const salvo = localStorage.getItem('gio-rotina');
    if (salvo) return JSON.parse(salvo);
  } catch (erro) {
    // se der problema ao ler, começa com as tarefas padrão
  }
  return tarefasPadrao.map(t => ({ ...t }));
}

function salvarTarefas() {
  localStorage.setItem('gio-rotina', JSON.stringify(tarefasRotina));
}

let tarefasRotina = carregarTarefas();
let filtroAtual = 'Todas';

// Evita que texto digitado vire código HTML
function limparTexto(texto) {
  const div = document.createElement('div');
  div.textContent = texto;
  return div.innerHTML;
}

function desenharFiltros() {
  const opcoes = ['Todas', ...categoriasRotina];
  document.getElementById('filtros').innerHTML = opcoes.map(nome => {
    const ativo = nome === filtroAtual ? ' ativo' : '';
    return `<button class="chip${ativo}" data-filtro="${nome}">${nome}</button>`;
  }).join('');
}

function desenharRotina() {
  const visiveis = tarefasRotina.filter(t =>
    filtroAtual === 'Todas' || t.categoria === filtroAtual
  );

  let html = gruposRotina.map(grupo => {
    const doGrupo = visiveis.filter(t => t.grupo === grupo);
    if (doGrupo.length === 0) return '';

    const linhas = doGrupo.map(t => `
      <div class="tarefa">
        <label class="tarefa-texto">
          <input type="checkbox" data-id="${t.id}" ${t.feita ? 'checked' : ''}>
          <span>${limparTexto(t.texto)}</span>
        </label>
        <button class="apagar" data-id="${t.id}" aria-label="Apagar tarefa">×</button>
      </div>
    `).join('');

    return `<div class="cartao"><h2>${grupo}</h2>${linhas}</div>`;
  }).join('');

  if (html === '') {
    html = '<p class="vazio">Nenhuma tarefa aqui ainda.</p>';
  }

  document.getElementById('lista-rotina').innerHTML = html;
}

// Marcar ou desmarcar
document.getElementById('lista-rotina').addEventListener('change', e => {
  if (e.target.type !== 'checkbox') return;
  const tarefa = tarefasRotina.find(t => t.id === Number(e.target.dataset.id));
  if (!tarefa) return;
  tarefa.feita = e.target.checked;
  salvarTarefas();
  desenharRotina();
});

// Apagar
document.getElementById('lista-rotina').addEventListener('click', e => {
  const botao = e.target.closest('.apagar');
  if (!botao) return;
  tarefasRotina = tarefasRotina.filter(t => t.id !== Number(botao.dataset.id));
  salvarTarefas();
  desenharRotina();
});

// Trocar o filtro
document.getElementById('filtros').addEventListener('click', e => {
  const botao = e.target.closest('.chip');
  if (!botao) return;
  filtroAtual = botao.dataset.filtro;
  desenharFiltros();
  desenharRotina();
});

// Preencher as opções do formulário
document.getElementById('nova-grupo').innerHTML =
  gruposRotina.map(g => `<option>${g}</option>`).join('');
document.getElementById('nova-categoria').innerHTML =
  categoriasRotina.map(c => `<option>${c}</option>`).join('');

// Adicionar tarefa nova
document.getElementById('form-tarefa').addEventListener('submit', e => {
  e.preventDefault();
  const campo = document.getElementById('nova-texto');
  const texto = campo.value.trim();
  if (texto === '') return;

  tarefasRotina.push({
    id: Date.now(),
    texto: texto,
    grupo: document.getElementById('nova-grupo').value,
    categoria: document.getElementById('nova-categoria').value,
    feita: false
  });
  salvarTarefas();
  campo.value = '';
  desenharRotina();
});

desenharFiltros();
desenharRotina();

// ===== QUADROS =====

const colunasQuadro = ['A fazer', 'Fazendo', 'Feito'];
const categoriasQuadro = ['Estudos', 'Casa', 'Saúde', 'Lazer', 'Finanças'];

// Cards que aparecem na primeira vez que o app abre
const cardsPadrao = [
  { id: 1, texto: 'Ler capítulo 3',    coluna: 'A fazer', categoria: 'Estudos' },
  { id: 2, texto: 'Marcar dentista',   coluna: 'A fazer', categoria: 'Saúde' },
  { id: 3, texto: 'Planejar viagem',   coluna: 'A fazer', categoria: 'Lazer' },
  { id: 4, texto: 'Relatório final',   coluna: 'Fazendo', categoria: 'Estudos' },
  { id: 5, texto: 'Arrumar o quarto',  coluna: 'Fazendo', categoria: 'Casa' },
  { id: 6, texto: 'Entregar trabalho', coluna: 'Feito',   categoria: 'Estudos' }
];

function carregarCards() {
  try {
    const salvo = localStorage.getItem('gio-quadros');
    if (salvo) return JSON.parse(salvo);
  } catch (erro) {
    // se der problema ao ler, começa com os cards padrão
  }
  return cardsPadrao.map(c => ({ ...c }));
}

function salvarCards() {
  localStorage.setItem('gio-quadros', JSON.stringify(cardsQuadro));
}

let cardsQuadro = carregarCards();

function desenharQuadros() {
  document.getElementById('colunas').innerHTML = colunasQuadro.map((nomeColuna, posicao) => {
    const doGrupo = cardsQuadro.filter(c => c.coluna === nomeColuna);

    const cards = doGrupo.map(c => `
      <div class="card">
        <span>${limparTexto(c.texto)}</span>
        <div class="card-rodape">
          <span class="chip">${limparTexto(c.categoria)}</span>
          <div class="card-acoes">
            <button class="mover" data-id="${c.id}" data-dir="-1" aria-label="Mover para a coluna anterior" ${posicao === 0 ? 'disabled' : ''}>‹</button>
            <button class="apagar" data-id="${c.id}" aria-label="Apagar card">×</button>
            <button class="mover" data-id="${c.id}" data-dir="1" aria-label="Mover para a próxima coluna" ${posicao === colunasQuadro.length - 1 ? 'disabled' : ''}>›</button>
          </div>
        </div>
      </div>
    `).join('');

    const vazio = doGrupo.length === 0 ? '<p class="coluna-vazia">Nenhum card</p>' : '';

    return `<div class="coluna"><h2>${nomeColuna}</h2>${cards}${vazio}</div>`;
  }).join('');
}

// Mover e apagar
document.getElementById('colunas').addEventListener('click', e => {
  const botaoMover = e.target.closest('.mover');
  const botaoApagar = e.target.closest('.apagar');

  if (botaoMover) {
    const card = cardsQuadro.find(c => c.id === Number(botaoMover.dataset.id));
    if (!card) return;
    const novaPosicao = colunasQuadro.indexOf(card.coluna) + Number(botaoMover.dataset.dir);
    if (novaPosicao < 0 || novaPosicao >= colunasQuadro.length) return;
    card.coluna = colunasQuadro[novaPosicao];
    salvarCards();
    desenharQuadros();
  }

  if (botaoApagar) {
    cardsQuadro = cardsQuadro.filter(c => c.id !== Number(botaoApagar.dataset.id));
    salvarCards();
    desenharQuadros();
  }
});

// Preencher as opções do formulário
document.getElementById('card-coluna').innerHTML =
  colunasQuadro.map(c => `<option>${c}</option>`).join('');
document.getElementById('card-categoria').innerHTML =
  categoriasQuadro.map(c => `<option>${c}</option>`).join('');

// Adicionar card
document.getElementById('form-card').addEventListener('submit', e => {
  e.preventDefault();
  const campo = document.getElementById('card-texto');
  const texto = campo.value.trim();
  if (texto === '') return;

  cardsQuadro.push({
    id: Date.now(),
    texto: texto,
    coluna: document.getElementById('card-coluna').value,
    categoria: document.getElementById('card-categoria').value
  });
  salvarCards();
  campo.value = '';
  desenharQuadros();
});

desenharQuadros();

// ===== INÍCIO =====

// Chave de hoje, ex: "2026-11-21"
function chaveDeHoje() {
  const agora = new Date();
  return chaveData(agora.getFullYear(), agora.getMonth(), agora.getDate());
}

function desenharInicio() {
  const agora = new Date();

  // Data no cabeçalho
  const dataTexto = agora.toLocaleDateString('pt-BR', {
    weekday: 'long', day: 'numeric', month: 'long'
  });
  document.getElementById('data-hoje').textContent =
    dataTexto.charAt(0).toUpperCase() + dataTexto.slice(1);

  // Compromissos de hoje, ordenados pela hora
  const deHoje = [...(compromissos[chaveDeHoje()] || [])]
    .sort((a, b) => a.hora.localeCompare(b.hora));

  const caixa = document.getElementById('inicio-hoje');
  if (deHoje.length === 0) {
    caixa.innerHTML = '<p class="vazio" style="margin:0">Nenhum compromisso hoje.</p>';
  } else {
    caixa.innerHTML = deHoje.map(c => `
      <div class="tarefa">
        <label class="tarefa-texto">
          <input type="checkbox" data-id="${c.id}" ${c.feita ? 'checked' : ''}>
          <span>${limparTexto(c.titulo)}</span>
        </label>
        <small>${c.hora}</small>
      </div>
    `).join('');
  }

  // Próximo compromisso: o primeiro que ainda não foi feito e não passou do horário
  const horaAgora = String(agora.getHours()).padStart(2, '0') + ':' +
                    String(agora.getMinutes()).padStart(2, '0');
  const proximo = deHoje.find(c => !c.feita && c.hora >= horaAgora);

  const tituloProximo = document.getElementById('proximo-titulo');
  const horaProximo = document.getElementById('proximo-hora');
  if (proximo) {
    tituloProximo.textContent = proximo.titulo;
    horaProximo.textContent = proximo.hora;
    horaProximo.hidden = false;
  } else {
    tituloProximo.textContent = 'Nada mais por hoje';
    horaProximo.hidden = true;
  }

  // Quantos cards estão em "Fazendo"
  const emAndamento = cardsQuadro.filter(c => c.coluna === 'Fazendo').length;
  document.getElementById('atalho-quadros').textContent =
    emAndamento === 0 ? 'Nada em andamento' : emAndamento + ' em andamento';
}

// Marcar compromisso como feito
document.getElementById('inicio-hoje').addEventListener('change', e => {
  if (e.target.type !== 'checkbox') return;
  const lista = compromissos[chaveDeHoje()] || [];
  const item = lista.find(c => c.id === Number(e.target.dataset.id));
  if (!item) return;
  item.feita = e.target.checked;
  salvarCompromissos();
  desenharInicio();
});

// Cards coloridos levam para outras telas
document.querySelector('.atalhos').addEventListener('click', e => {
  const botao = e.target.closest('[data-ir]');
  if (botao) irParaTela(botao.dataset.ir);
});

desenharInicio();

// ===== PWA =====
if ('serviceWorker' in navigator) {
  window.addEventListener('load', () => {
    navigator.serviceWorker.register('sw.js');
  });
}

// ===== ABERTURA =====
const abertura = document.getElementById('abertura');

function fecharAbertura() {
  if (!abertura || abertura.classList.contains('saindo')) return;
  abertura.classList.add('saindo');
  setTimeout(() => abertura.remove(), 1000);
}

setTimeout(fecharAbertura, 5800);
abertura.addEventListener('click', fecharAbertura); // tocar pula a abertura