const $ = (s, el = document) => el.querySelector(s);
const tela = $('#conteudo');
const reais = new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL', maximumFractionDigits: 0 });
const numero = new Intl.NumberFormat('pt-BR');
const esc = (t) => String(t).replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);
const semAcento = (t) => t.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();
const unicos = (campo) => [...new Set(CARROS.map((c) => c[campo]))].sort((a, b) => a.localeCompare(b, 'pt-BR'));
const nome = (c) => `${c.marca} ${c.modelo}`;
const linkZap = (texto) => `https://wa.me/${CONTATO.whatsapp}?text=${encodeURIComponent(texto)}`;

/* ---------- peças reutilizadas ---------- */
// Fotos reais da loja, publicadas nos anúncios do portal. Sem foto, entra o desenho do carro.
const foto = (c, n = 0, adiar = true) => (c.fotos[n]
  ? `<img class="foto" data-carro="${c.id}" src="${esc(c.fotos[n])}" alt="${esc(nome(c))} ${esc(c.cor.toLowerCase())}, foto ${n + 1} de ${c.fotos.length}"${adiar ? ' loading="lazy"' : ''} referrerpolicy="no-referrer">`
  : desenharCarro(c));
const cena = (c, ...opcoesFoto) => `<div class="cena">${foto(c, ...opcoesFoto)}</div>`;
const precoTexto = (c) => (c.preco ? reais.format(c.preco) : 'Consulte');
const anoKm = (c) => [c.ano, c.km && `${numero.format(c.km)} km`].filter(Boolean).join(' · ');
const seloMarca = (m) => `<span class="selo" aria-hidden="true">${MARCAS[m] ? `<img src="${esc(MARCAS[m])}" alt="" data-marca="${esc(m)}">` : esc(m[0])}</span>`;

// Ícones pequenos dos dados do card
const ICONES = {
  ano: '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3.5" y="5" width="17" height="15" rx="2.5"/><path d="M3.5 10h17M8 3v4M16 3v4"/></svg>',
  km: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4.5 17a8.5 8.5 0 1 1 15 0"/><path d="m12 13 4-4"/><circle cx="12" cy="13" r="1.2"/></svg>',
  cambio: '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="6" cy="5" r="2"/><circle cx="12" cy="5" r="2"/><circle cx="18" cy="5" r="2"/><circle cx="6" cy="19" r="2"/><circle cx="12" cy="19" r="2"/><path d="M6 7v12M12 7v12M18 7v5H6"/></svg>',
};
const ICONE_IG = '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3" y="3" width="18" height="18" rx="5"/><circle cx="12" cy="12" r="4"/><circle cx="17.5" cy="6.5" r=".6"/></svg>';
const KM_BAIXA = 35000;
const etiqueta = (c) => {
  if (c.semEntrada) return '<span class="etiqueta">Financia sem entrada</span>';
  if (c.km && c.km < KM_BAIXA) return '<span class="etiqueta">Baixa km</span>';
  return '';
};
const cartao = (c) => `<li class="cartao">
  ${cena(c)}${etiqueta(c)}
  <div class="cartao-texto">
    <h3><a href="#/carro/${c.id}">${esc(nome(c))}</a></h3>
    <p class="versao">${esc(c.versao)}</p>
    <p class="fatos"><span>${ICONES.ano}${c.ano}</span>${c.km ? `<span>${ICONES.km}${numero.format(c.km)} km</span>` : ''}<span>${ICONES.cambio}${esc(c.cambio)}</span></p>
    <div class="cartao-pe"><p class="preco${c.preco ? '' : ' consulte'}">${precoTexto(c)}</p><span class="ver" aria-hidden="true">Ver detalhes <b>→</b></span></div>
  </div>
</li>`;
const grade = (lista) => `<ul class="grade">${lista.map(cartao).join('')}</ul>`;
const opcoes = (lista, atual, vazio) => `<option value="">${vazio}</option>${lista.map(([v, t]) => `<option value="${esc(v)}"${String(v) === String(atual ?? '') ? ' selected' : ''}>${esc(t)}</option>`).join('')}`;
const simples = (valores) => valores.map((v) => [v, v]);
const campo = (rotulo, html) => `<label><span>${rotulo}</span>${html}</label>`;
const contagem = (n) => (n === 1 ? '1 veículo encontrado' : `${n} veículos encontrados`);

/* ---------- busca ---------- */
// Preço e km podem faltar no anúncio: esses vão para o fim da lista.
const porCampo = (campo, sinal = 1) => (a, b) => (a[campo] == null) - (b[campo] == null) || sinal * (a[campo] - b[campo]);
const ORDENS = {
  chegada: ['Últimos anunciados', (a, b) => b.codigo - a.codigo],
  recentes: ['Ano mais novo', (a, b) => b.ano - a.ano || b.codigo - a.codigo],
  preco: ['Menor preço', porCampo('preco')],
  '-preco': ['Maior preço', porCampo('preco', -1)],
};
// Slider de preço: vai do carro mais barato ao mais caro, de 5 em 5 mil.
// No ponto máximo, o filtro fica desligado ("qualquer valor").
const PASSO_PRECO = 5000;
const PRECOS = CARROS.map((c) => c.preco).filter(Boolean);
const PRECO_MIN = Math.ceil(Math.min(...PRECOS) / PASSO_PRECO) * PASSO_PRECO;
const PRECO_MAX = Math.ceil(Math.max(...PRECOS) / PASSO_PRECO) * PASSO_PRECO;
const mil = (v) => `R$ ${numero.format(v / 1000)} mil`;
// Pinta a parte da trilha do slider até o botão
const pintarFaixa = (r) => r.style.setProperty('--p', `${((r.value - r.min) / (r.max - r.min)) * 100}%`);

function filtrar(f) {
  const palavras = semAcento(f.q || '').split(/\s+/).filter(Boolean);
  return CARROS.filter((c) => {
    const texto = semAcento(`${c.marca} ${c.modelo} ${c.versao}`);
    return palavras.every((p) => texto.includes(p))
      && ['tipo', 'marca', 'cambio', 'combustivel'].every((k) => !f[k] || c[k] === f[k])
      && (!f.max || !c.preco || c.preco <= Number(f.max)) // "consulte" sempre aparece
      && (!f.ano || c.ano >= Number(f.ano));
  }).sort((ORDENS[f.ordem] || ORDENS.chegada)[1]);
}
const lerForm = (form) => Object.fromEntries([...new FormData(form)].filter(([, v]) => String(v).trim()));
const urlBusca = (f = {}) => {
  const q = new URLSearchParams(f).toString();
  return `#/carros${q ? `?${q}` : ''}`;
};

/* ---------- telas ---------- */
const DESTAQUES = 8;

function telaInicio() {
  tela.innerHTML = `
  <section class="capa"><div class="largura">
    <h1>Seu próximo carro está na <em>Ativa</em></h1>
    <p>Seminovos revisados em Rio Grande. Escolha o veículo e fale direto com a loja.</p>
    <form id="busca-inicio" class="barra-busca" role="search">
      <label class="so-leitor" for="q-inicio">Marca ou modelo</label>
      <input id="q-inicio" type="search" name="q" placeholder="Marca ou modelo" autocomplete="off">
      <button class="botao">Buscar</button>
    </form>
    <ul class="capa-selos"><li>${CARROS.length} veículos à pronta entrega</li><li>Opções com financiamento sem entrada</li><li>Carros e motos</li></ul>
  </div></section>

  <nav class="faixa-marcas" aria-label="Marcas"><ul class="largura marcas">${unicos('marca').map((m) => `<li><a href="${urlBusca({ marca: m })}">${seloMarca(m)}<span>${esc(m)}</span></a></li>`).join('')}</ul></nav>

  <section class="largura bloco">
    <h2>Chegaram agora</h2>
    ${grade(filtrar({}).slice(0, DESTAQUES))}
    <p class="centro"><a class="botao" href="${urlBusca()}">Ver todos os ${CARROS.length} veículos</a></p>
  </section>

  ${blocoLoja()}`;

  $('#busca-inicio').addEventListener('submit', (e) => {
    e.preventDefault();
    location.hash = urlBusca(lerForm(e.target));
  });
}

const blocoLoja = () => `<section class="loja"><div class="largura loja-linha">
  <div><h2>Visite a loja</h2><p class="nota">Horário ilustrativo: confirme com a loja.</p></div>
  <dl>
    <div><dt>Endereço</dt><dd><a href="${esc(LOJA.mapa)}" target="_blank" rel="noopener">${esc(LOJA.endereco)}</a><br>${esc(LOJA.bairro)}, ${esc(LOJA.cidade)}<br><span class="nota">${esc(LOJA.acesso)}</span></dd></div>
    <div><dt>Horário</dt><dd>Seg. a sex., 8h30 às 18h30<br>Sáb., 9h às 13h</dd></div>
    <div><dt>WhatsApp e telefone</dt><dd><a href="${esc(linkZap('Olá! Vim pelo site da Ativa Veículos.'))}" target="_blank" rel="noopener">${CONTATO.exibicao}</a><br><a href="tel:+${TELEFONE.numero}">${TELEFONE.exibicao}</a></dd></div>
  </dl>
</div></section>`;

const MAIS = ['ano', 'cambio', 'combustivel'];
// Anos do filtro: degraus fixos (o estoque vai de 2007 a 2025, um botão por ano não caberia)
const ANOS = ['2010', '2014', '2018', '2022'].filter((a) => CARROS.some((c) => c.ano >= Number(a)));

// Silhuetas de carroceria (perfil lateral, frente à direita), usadas nos botões de tipo
const RODAS = '<g class="roda"><circle cx="16" cy="20" r="4.6"/><circle class="cubo" cx="16" cy="20" r="1.7"/></g><g class="roda"><circle cx="48" cy="20" r="4.6"/><circle class="cubo" cx="48" cy="20" r="1.7"/></g>';
const SILHUETAS = {
  '': '<rect x="20" y="3" width="10" height="10" rx="2"/><rect x="34" y="3" width="10" height="10" rx="2"/><rect x="20" y="16" width="10" height="10" rx="2"/><rect x="34" y="16" width="10" height="10" rx="2"/>',
  hatch: `<path d="M9 20v-7c0-2.5 1-4.8 3-6.5l1.5-1h17c2 0 3 .5 4.5 1.5L42 12l12 1.5c2 .4 3 1.8 3 3.5V20z"/><path class="vidro" d="M13.5 11.5 15.5 7h8v4.5zM25.5 7h5c1.5 0 2.5.5 3.5 1.5l3.5 3h-12z"/>${RODAS}`,
  sedan: `<path d="M3 20v-5c0-1 1-2 3-2.2l10-.8 7-5.5c1-.7 2.5-1 4-1h11c1.5 0 3 .5 4 1.5l5 5 11 1.3c2 .3 3 1.7 3 3.2V20z"/><path class="vidro" d="m19 11.8 5-4.3h7v4.3zM33 7.5h5c1 0 2 .5 2.7 1.1l3.3 3.2H33z"/>${RODAS}`,
  suv: `<path d="M4 20V9c0-2.5 1.5-5 5-5h31c2 0 3 .5 4 1.5l6 5.5 7 1.5c2.5.5 3.5 2 3.5 4V20z"/><path class="vidro" d="M8 10.5V7c0-.7.5-1 1.2-1H18v4.5zM20 6h10v4.5H20zM32 6h7.5c1 0 1.8.4 2.5 1l4 3.5H32z"/>${RODAS}`,
  picape: `<path d="M2 20v-8h26V5.5c0-.9.7-1.5 1.5-1.5H40c1.5 0 2.5.5 3.5 1.5l5.5 5.5 8 1.3c2.5.4 4 2 4 4.2V20z"/><path class="vidro" d="M31 10.5v-4h8.5c.8 0 1.5.3 2.1.9l3.4 3.1z"/>${RODAS}`,
  minivan: `<path d="M3 20v-8c0-3 1.5-6 5-6.8L13 4h24c2 0 3.2.5 4.5 1.5l5.5 5.5 9 1.3c2.5.4 4 2 4 4V20z"/><path class="vidro" d="M8 11V8c0-1 .6-1.6 1.6-1.8L13 6h7v5zM22 6h8v5h-8zM32 6h4.5c1 0 1.8.4 2.5 1l4 4H32z"/>${RODAS}`,
  moto: '<g class="roda"><circle cx="14" cy="19" r="6.5"/><circle class="cubo" cx="14" cy="19" r="3"/></g><g class="roda"><circle cx="50" cy="19" r="6.5"/><circle class="cubo" cx="50" cy="19" r="3"/></g><path d="M14 19 24 11h14l5-3h5l-2 3 4 8h-3l-3.5-6.5L36 17H24z"/><path d="M26 10.5c1-2 3-3 6-3h6l-2 3z"/><path d="M44 6.5 47 3h3l-2 4z"/>',
};
const silhueta = (k) => `<svg viewBox="0 0 64 28" aria-hidden="true">${SILHUETAS[k]}</svg>`;

// Grupo de botões de escolha única (rádios). O valor "" é a opção "todos".
const escolhas = (nomeCampo, legenda, lista, atual, classe = '') => `<fieldset class="segmentado ${classe}">
  <legend>${legenda}</legend><div>${lista.map(([v, t, extra = '']) => `<label><input type="radio" name="${nomeCampo}" value="${esc(v)}"${String(v) === String(atual ?? '') ? ' checked' : ''}><span>${extra}${esc(t)}</span></label>`).join('')}</div></fieldset>`;

// Seletor de marca com logo em cada opção (um <select> nativo não mostra imagens).
// O valor vai num campo oculto "marca", lido pelo formulário como qualquer outro.
const TODAS_MARCAS = '<span class="selo selo-todas" aria-hidden="true"><svg viewBox="0 0 16 16"><rect x="1" y="1" width="6" height="6" rx="1.5"/><rect x="9" y="1" width="6" height="6" rx="1.5"/><rect x="1" y="9" width="6" height="6" rx="1.5"/><rect x="9" y="9" width="6" height="6" rx="1.5"/></svg></span>';
const itemMarca = (m) => (m ? `${seloMarca(m)}<span>${esc(m)}</span>` : `${TODAS_MARCAS}<span>Todas as marcas</span>`);
const listaMarcas = (atual = '') => {
  const valor = unicos('marca').includes(atual) ? atual : '';
  return `<div class="campo-marca"><span class="rotulo" id="rotulo-marca">Marca</span>
  <div class="lista-marca">
    <input type="hidden" name="marca" value="${esc(valor)}">
    <button type="button" id="botao-marca" aria-haspopup="listbox" aria-expanded="false" aria-controls="opcoes-marca" aria-labelledby="rotulo-marca botao-marca">${itemMarca(valor)}</button>
    <ul role="listbox" id="opcoes-marca" tabindex="-1" aria-labelledby="rotulo-marca" hidden>
      ${['', ...unicos('marca')].map((m, i) => `<li role="option" id="marca-op-${i}" data-valor="${esc(m)}" aria-selected="${m === valor}">${itemMarca(m)}</li>`).join('')}
    </ul>
  </div></div>`;
};

function ligarListaMarcas(form) {
  const campoMarca = form.elements.marca;
  const botao = $('#botao-marca');
  const lista = $('#opcoes-marca');
  const itens = [...lista.children];
  let ativo = 0;
  const marcar = (i) => {
    ativo = (i + itens.length) % itens.length;
    itens.forEach((li, j) => li.classList.toggle('ativo', j === ativo));
    lista.setAttribute('aria-activedescendant', itens[ativo].id);
    itens[ativo].scrollIntoView({ block: 'nearest' });
  };
  const abrir = () => {
    lista.hidden = false;
    botao.setAttribute('aria-expanded', 'true');
    marcar(Math.max(0, itens.findIndex((li) => li.dataset.valor === campoMarca.value)));
    lista.focus();
  };
  const fechar = (devolverFoco = true) => {
    if (lista.hidden) return;
    lista.hidden = true;
    botao.setAttribute('aria-expanded', 'false');
    if (devolverFoco) botao.focus();
  };
  const escolher = (i) => {
    const valor = itens[i].dataset.valor;
    itens.forEach((li, j) => li.setAttribute('aria-selected', String(j === i)));
    botao.innerHTML = itemMarca(valor);
    fechar();
    if (campoMarca.value !== valor) {
      campoMarca.value = valor;
      form.dispatchEvent(new Event('input', { bubbles: true }));
    }
  };
  // Usado pelo "Limpar filtros"
  form.limparMarca = () => {
    campoMarca.value = '';
    botao.innerHTML = itemMarca('');
    itens.forEach((li, j) => li.setAttribute('aria-selected', String(j === 0)));
  };
  botao.addEventListener('click', () => (lista.hidden ? abrir() : fechar()));
  botao.addEventListener('keydown', (e) => {
    if (['ArrowDown', 'ArrowUp'].includes(e.key)) { e.preventDefault(); abrir(); }
  });
  lista.addEventListener('click', (e) => {
    const li = e.target.closest('[role=option]');
    if (li) escolher(itens.indexOf(li));
  });
  lista.addEventListener('mousemove', (e) => {
    const li = e.target.closest('[role=option]');
    if (li && itens.indexOf(li) !== ativo) marcar(itens.indexOf(li));
  });
  lista.addEventListener('keydown', (e) => {
    const teclas = {
      ArrowDown: () => marcar(ativo + 1), ArrowUp: () => marcar(ativo - 1),
      Home: () => marcar(0), End: () => marcar(itens.length - 1),
      Enter: () => escolher(ativo), ' ': () => escolher(ativo), Escape: () => fechar(),
    };
    if (teclas[e.key]) { e.preventDefault(); teclas[e.key](); return; }
    if (e.key === 'Tab') { fechar(false); return; }
    if (e.key.length === 1) {
      const letra = e.key.toLowerCase();
      const ordem = [...itens.slice(ativo + 1), ...itens.slice(0, ativo + 1)];
      const achado = ordem.find((li) => li.dataset.valor.toLowerCase().startsWith(letra));
      if (achado) marcar(itens.indexOf(achado));
    }
  });
  lista.addEventListener('focusout', (e) => { if (!e.currentTarget.parentElement.contains(e.relatedTarget)) fechar(false); });
}

function telaBusca(params) {
  const f = Object.fromEntries(params);
  const tipos = [['', 'Todos'], ...Object.entries(CATEGORIAS).map(([k, t]) => [k, t.nome])]
    .map(([k, t]) => [k, t, silhueta(k)]);
  tela.innerHTML = `<div class="largura busca">
    <h1>Estoque</h1>
    <form id="filtros" class="filtros campos" role="search">
      <div class="principais">
        ${campo('Marca ou modelo', `<input type="search" name="q" value="${esc(f.q || '')}" placeholder="Ex.: Onix" autocomplete="off">`)}
        ${listaMarcas(f.marca)}
        <label class="faixa-preco"><span>Preço até <output id="preco-valor"></output></span>
          <input type="range" name="max" min="${PRECO_MIN}" max="${PRECO_MAX}" step="${PASSO_PRECO}" value="${Math.min(Math.max(Number(f.max) || PRECO_MAX, PRECO_MIN), PRECO_MAX)}" aria-describedby="preco-limites">
          <small id="preco-limites" class="limites"><span>${mil(PRECO_MIN)}</span><span>${mil(PRECO_MAX)}</span></small></label>
      </div>
      ${escolhas('tipo', 'Tipo de veículo', tipos, f.tipo, 'tipos')}
      <details${MAIS.some((k) => f[k]) ? ' open' : ''}><summary>Mais opções</summary><div class="mais">
        ${escolhas('ano', 'Ano a partir de', [['', 'Qualquer'], ...simples(ANOS)], f.ano)}
        ${escolhas('cambio', 'Câmbio', [['', 'Todos'], ...simples(unicos('cambio'))], f.cambio)}
        ${escolhas('combustivel', 'Combustível', [['', 'Todos'], ...simples(unicos('combustivel'))], f.combustivel)}
      </div></details>
    </form>
    <div class="titulo-linha">
      <p id="total" tabindex="-1" aria-live="polite"></p>
      <button type="button" class="texto-botao" id="limpar" hidden>Limpar filtros</button>
      <label class="ordem">Ordenar por <select name="ordem" form="filtros">${Object.entries(ORDENS).map(([k, [t]]) => `<option value="${k}"${k === f.ordem ? ' selected' : ''}>${t}</option>`).join('')}</select></label>
    </div>
    <div id="resultado"></div>
  </div>`;

  const form = $('#filtros');
  const atualizar = () => {
    const atual = lerForm(form);
    if (atual.ordem === 'chegada') delete atual.ordem;
    const preco = form.elements.max;
    pintarFaixa(preco);
    const semLimite = Number(preco.value) >= PRECO_MAX;
    if (semLimite) delete atual.max;
    $('#preco-valor').textContent = semLimite ? 'Qualquer valor' : reais.format(preco.value);
    preco.setAttribute('aria-valuetext', $('#preco-valor').textContent);
    history.replaceState(null, '', urlBusca(atual));
    const lista = filtrar(atual);
    $('#total').textContent = lista.length ? contagem(lista.length) : 'Nenhum veículo encontrado';
    $('#limpar').hidden = !Object.keys(atual).some((k) => k !== 'ordem');
    $('#resultado').innerHTML = lista.length ? grade(lista)
      : '<div class="vazio"><p>Nenhum veículo combina com essa busca. Tente outra marca ou um preço maior.</p></div>';
  };
  ligarListaMarcas(form);
  form.addEventListener('input', atualizar);
  // O seletor de ordem fica fora do <form>, então o evento dele não borbulha até lá.
  form.elements.ordem.addEventListener('input', atualizar);
  form.addEventListener('submit', (e) => e.preventDefault());
  $('#limpar').addEventListener('click', () => {
    const ordem = form.elements.ordem.value;
    form.reset();
    form.querySelectorAll('input[type=search], select').forEach((el) => { el.value = ''; });
    form.limparMarca();
    form.querySelectorAll('input[type=radio][value=""]').forEach((el) => { el.checked = true; });
    form.elements.max.value = PRECO_MAX;
    form.elements.ordem.value = ordem;
    atualizar();
    $('#total').focus({ preventScroll: true });
  });
  atualizar();
}

const parcela = (valor, meses) => (valor * TAXA_MENSAL) / (1 - (1 + TAXA_MENSAL) ** -meses);

function telaCarro(id) {
  const c = CARROS.find((x) => x.id === id);
  if (!c) { telaNaoAchou(); return; }
  document.title = `${nome(c)} ${c.ano} | Ativa Veículos`;
  const ficha = {
    Ano: c.ano, Quilometragem: c.km ? `${numero.format(c.km)} km` : 'Consulte', Câmbio: c.cambio,
    Combustível: c.combustivel, Cor: c.cor, ...(c.portas ? { Portas: c.portas } : {}), 'Código do anúncio': c.codigo,
  };
  const descricao = `${nome(c)} ${c.versao} ${c.ano}`;
  // Primeiro os do mesmo tipo, depois os de preço mais próximo.
  const distancia = (x) => (x.preco && c.preco ? Math.abs(x.preco - c.preco) : Infinity);
  const parecidos = CARROS.filter((x) => x !== c)
    .sort((a, b) => (b.tipo === c.tipo) - (a.tipo === c.tipo) || distancia(a) - distancia(b)).slice(0, 4);
  const passo = 500;
  const entradaMax = Math.floor((c.preco * 0.8) / passo) * passo;
  const entradaIni = c.semEntrada ? 0 : Math.round((c.preco * 0.3) / passo) * passo;
  // As miniaturas usam a versão de 112px do portal, mesmo nome em /fotos/
  const miniaturas = c.fotos.length > 1 ? `<ul class="miniaturas" aria-label="Fotos">${c.fotos.map((url, i) => `<li><button type="button" data-foto="${i}" aria-label="Ver foto ${i + 1}"${i === 0 ? ' aria-current="true"' : ''}><img src="${esc(url.replace('/fotopop/', '/fotos/'))}" alt="" loading="lazy" referrerpolicy="no-referrer"></button></li>`).join('')}</ul>` : '';
  const simulador = c.preco ? `<section class="simulador"><h2>Estimativa de parcela</h2>
        <form id="simulador">
          <label>Entrada <output id="entrada-valor"></output>
            <input type="range" name="entrada" min="0" max="${entradaMax}" step="${passo}" value="${entradaIni}"></label>
          <fieldset><legend>Parcelas</legend>${[24, 36, 48, 60].map((m) => `<label><input type="radio" name="meses" value="${m}"${m === 48 ? ' checked' : ''}><span>${m}x</span></label>`).join('')}</fieldset>
        </form>
        <p class="parcela" id="parcela" aria-live="polite"></p>
        <p class="nota">Valor estimado com juros de ${(TAXA_MENSAL * 100).toLocaleString('pt-BR', { maximumFractionDigits: 2 })}% ao mês, sem IOF, tarifas e seguros. Taxa e aprovação dependem da análise de crédito do banco.</p>
        <a class="botao contorno" id="zap-simulacao" target="_blank" rel="noopener">Quero uma simulação real</a>
      </section>`
    : `<section class="simulador"><h2>Preço sob consulta</h2><p>Fale com a loja para saber valor e condições de pagamento deste veículo.</p>
        <a class="botao contorno" target="_blank" rel="noopener" href="${esc(linkZap(`Olá! Qual o valor do ${descricao}?`))}">Consultar preço</a></section>`;

  tela.innerHTML = `<div class="largura">
    <a class="voltar" href="${urlBusca()}">← Voltar ao estoque</a>
    <div class="detalhe">
      <div class="palco">${cena(c, 0, false)}${miniaturas}<p class="nota">${c.fotos.length ? `Fotos do veículo, publicadas pela loja (${c.fotos.length}).` : 'Anúncio sem fotos: o desenho é ilustrativo.'}</p></div>
      <div class="compra">
        <p class="marca-linha">${seloMarca(c.marca)}${esc(c.marca)}</p>
        <h1>${esc(c.modelo)}</h1>
        <p class="versao">${esc(c.versao)}</p>
        <p class="fatos"><span>${c.ano}</span>${c.km ? `<span>${numero.format(c.km)} km</span>` : ''}<span>${esc(c.cambio)}</span><span>${esc(c.combustivel)}</span></p>
        <p class="preco${c.preco ? '' : ' consulte'}">${precoTexto(c)}</p>
        ${c.semEntrada ? '<p class="selo-condicao">Financia sem entrada*</p>' : ''}
        <a class="botao" target="_blank" rel="noopener" href="${esc(linkZap(`Olá! Vi no site da Ativa Veículos o ${descricao}${c.preco ? ` por ${reais.format(c.preco)}` : ''} (código ${c.codigo}). Ainda está disponível?`))}">Tenho interesse</a>
        <a class="botao contorno" href="tel:+${TELEFONE.numero}">Ligar ${TELEFONE.exibicao}</a>
        <a class="ig" href="${esc(LOJA.instagram)}" target="_blank" rel="noopener">${ICONE_IG}Mais fotos e vídeos no Instagram</a>
      </div>
    </div>
    <div class="duas">
      <section><h2>Ficha técnica</h2><dl class="ficha">${Object.entries(ficha).map(([k, v]) => `<div><dt>${k}</dt><dd>${esc(v)}</dd></div>`).join('')}</dl>
        ${c.opcionais.length ? `<h2 class="sub">Opcionais</h2><ul class="opcionais">${c.opcionais.map((o) => `<li>${esc(o)}</li>`).join('')}</ul>` : ''}
        ${c.semEntrada ? '<p class="nota">*Sujeito à análise de crédito.</p>' : ''}</section>
      ${simulador}
    </div>
    <section class="bloco"><h2>Veja também</h2>${grade(parecidos)}</section>
  </div>`;

  // Galeria: a miniatura troca a foto grande
  tela.querySelectorAll('[data-foto]').forEach((b) => b.addEventListener('click', () => {
    tela.querySelector('.palco .cena').innerHTML = foto(c, Number(b.dataset.foto), false);
    tela.querySelectorAll('[data-foto]').forEach((x) => x.toggleAttribute('aria-current', x === b));
  }));

  const sim = $('#simulador');
  if (!sim) return;
  const calcular = () => {
    pintarFaixa(sim.elements.entrada);
    const entrada = Number(sim.elements.entrada.value);
    const meses = Number(sim.elements.meses.value);
    const valor = `${meses}x de ${parcela(c.preco - entrada, meses).toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })}`;
    $('#entrada-valor').textContent = reais.format(entrada);
    $('#parcela').textContent = valor;
    $('#zap-simulacao').href = linkZap(`Olá! Tenho interesse no ${descricao} (código ${c.codigo}). Pensei em dar ${reais.format(entrada)} de entrada e pagar em ${meses}x. Pode fazer uma simulação?`);
  };
  sim.addEventListener('input', calcular);
  sim.addEventListener('submit', (e) => e.preventDefault());
  calcular();
}

function telaVender() {
  const anoMax = new Date().getFullYear() + 1;
  tela.innerHTML = `<div class="largura bloco estreita"><h1>Venda ou troque seu carro</h1>
    <p>Ao enviar, o WhatsApp abre com a mensagem pronta. Nada fica salvo neste site.</p>
    <form id="vender" class="campos cartao-form">
      <label><span>Seu nome</span><input name="nome" required autocomplete="name"></label>
      <label><span>Marca e modelo</span><input name="modelo" required placeholder="Ex.: Honda Fit 1.5 EX"></label>
      <div class="par"><label><span>Ano do modelo</span><input name="ano" type="number" inputmode="numeric" min="1950" max="${anoMax}" required></label>
      <label><span>Quilometragem</span><input name="km" type="number" inputmode="numeric" min="0" required></label></div>
      <label><span>O que você quer fazer?</span><select name="objetivo"><option value="vender">Vender</option><option value="trocar">Trocar por outro carro</option></select></label>
      <button class="botao">Enviar pelo WhatsApp</button>
    </form></div>`;
  $('#vender').addEventListener('submit', (e) => {
    e.preventDefault();
    const d = lerForm(e.target);
    window.open(linkZap(`Olá! Sou ${d.nome} e quero ${d.objetivo} meu carro: ${d.modelo}, ano ${d.ano}, ${numero.format(d.km)} km.`), '_blank', 'noopener');
  });
}

function telaCreditos() {
  tela.innerHTML = `<div class="largura bloco estreita"><h1>Créditos das imagens</h1>
    <p>As fotos dos veículos são da própria Ativa Veículos, publicadas nos anúncios da loja no portal Veículos Aqui.</p>
    <p style="margin-top:1rem">Os logos das marcas vêm do Wikimedia Commons e são marcas registradas dos fabricantes, sem vínculo com a Ativa Veículos.</p></div>`;
}

function telaNaoAchou() {
  tela.innerHTML = `<div class="largura bloco"><h1>Página não encontrada</h1><div class="vazio"><p>A página não existe ou o veículo saiu do estoque.</p><a class="botao" href="${urlBusca()}">Ver estoque</a></div></div>`;
}

/* ---------- carregamento (skeleton) ---------- */
const osso = (classe) => `<div class="osso ${classe}"></div>`;
const ossoCartoes = (n) => `<div class="grade">${`<div class="cartao">${osso('o-foto')}<div class="cartao-texto">${osso('o-linha')}${osso('o-linha curta')}${osso('o-preco')}</div></div>`.repeat(n)}</div>`;
const ESQUELETOS = {
  '': () => `<div class="capa"><div class="largura">${osso('o-titulo')}${osso('o-campo')}</div></div>
    <div class="largura bloco">${osso('o-titulo')}${ossoCartoes(4)}</div>`,
  carros: () => `<div class="largura busca">${osso('o-titulo')}<div class="filtros">${osso('o-campo')}</div>${ossoCartoes(8)}</div>`,
  carro: () => `<div class="largura bloco"><div class="detalhe">${osso('o-foto')}<div class="compra">${osso('o-titulo')}${osso('o-linha curta')}${osso('o-preco')}${osso('o-campo').repeat(2)}</div></div></div>`,
};
// Carros cujas fotos aparecem primeiro em cada tela
const PRIMEIROS = {
  '': () => filtrar({}).slice(0, 4),
  carros: (busca) => filtrar(Object.fromEntries(new URLSearchParams(busca))).slice(0, 4),
  carro: (_, id) => CARROS.filter((c) => c.id === Number(id)),
};
const ESPERA_MIN = 350; // evita que o skeleton só pisque
const ESPERA_MAX = 2500; // conexão lenta: mostra a tela e deixa as fotos chegarem
const espera = (ms) => new Promise((ok) => setTimeout(ok, ms));
const fotosVistas = new Set();

function carregarFoto(c) {
  return new Promise((ok) => {
    if (!c.fotos.length) { ok(); return; }
    const img = new Image();
    img.referrerPolicy = 'no-referrer';
    img.onload = img.onerror = ok;
    img.src = c.fotos[0];
  }).then(() => fotosVistas.add(c.id));
}

/* ---------- rotas e eventos globais ---------- */
const TITULOS = { '': 'Ativa Veículos | Seminovos em Rio Grande', carros: 'Estoque | Ativa Veículos', vender: 'Vender meu carro | Ativa Veículos', creditos: 'Créditos das imagens | Ativa Veículos' };
function lerRota() {
  const [caminho, busca = ''] = location.hash.replace(/^#\/?/, '').split('?');
  const [rota, id] = caminho.split('/');
  return { rota, id, busca };
}

function desenharTela() {
  const { rota, id, busca } = lerRota();
  document.title = TITULOS[rota] || 'Ativa Veículos';
  const telas = {
    '': telaInicio, carros: () => telaBusca(new URLSearchParams(busca)), carro: () => telaCarro(Number(id)),
    vender: telaVender, creditos: telaCreditos,
  };
  (Object.hasOwn(telas, rota) ? telas[rota] : telaNaoAchou)();
  document.querySelectorAll('[data-rota]').forEach((a) => {
    if (a.dataset.rota === rota || (rota === 'carro' && a.dataset.rota === 'carros')) a.setAttribute('aria-current', 'page');
    else a.removeAttribute('aria-current');
  });
}

let navegacao = 0;
async function navegar(primeira) {
  const atual = ++navegacao;
  const { rota, id, busca } = lerRota();
  const faltam = Object.hasOwn(PRIMEIROS, rota) ? PRIMEIROS[rota](busca, id).filter((c) => !fotosVistas.has(c.id)) : [];
  if (primeira !== true) scrollTo(0, 0);
  if (faltam.length) {
    tela.setAttribute('aria-busy', 'true');
    tela.innerHTML = `<p class="so-leitor" role="status">Carregando</p><div aria-hidden="true">${ESQUELETOS[rota]()}</div>`;
    await Promise.all([espera(ESPERA_MIN), Promise.race([Promise.all(faltam.map(carregarFoto)), espera(ESPERA_MAX)])]);
    if (atual !== navegacao) return; // a pessoa já foi para outra tela
  }
  tela.removeAttribute('aria-busy');
  desenharTela();
  if (primeira !== true) tela.focus({ preventScroll: true });
}

document.addEventListener('click', (e) => {
  if (e.target.closest('.pular')) { e.preventDefault(); tela.focus(); }
});
addEventListener('hashchange', navegar);
// Se uma foto não carregar (sem internet, por exemplo), entra o desenho do carro.
document.addEventListener('error', (e) => {
  const id = Number(e.target.dataset?.carro);
  if (id) e.target.outerHTML = desenharCarro(CARROS.find((c) => c.id === id));
  else if (e.target.dataset?.marca) e.target.replaceWith(e.target.dataset.marca[0]);
}, true);
// Tira o brilho de carregamento de cada foto assim que ela chega.
document.addEventListener('load', (e) => {
  if (e.target.dataset?.carro) e.target.classList.add('pronta');
}, true);

// Contatos fixos do topo, do rodapé e do botão flutuante
const zapGeral = linkZap('Olá! Vim pelo site da Ativa Veículos.');
document.querySelectorAll('[data-zap]').forEach((a) => { a.href = zapGeral; });
document.querySelectorAll('[data-tel]').forEach((a) => {
  a.href = `tel:+${TELEFONE.numero}`;
  a.setAttribute('aria-label', `Ligar para ${TELEFONE.exibicao}`);
});
// No topo aparece o fixo (é o número do logo); no rodapé, o WhatsApp.
document.querySelectorAll('[data-tel] [data-tel-texto]').forEach((el) => { el.textContent = TELEFONE.exibicao; });
document.querySelectorAll('[data-zap][data-tel-texto]').forEach((el) => { el.textContent = CONTATO.exibicao; });
document.querySelectorAll('[data-instagram]').forEach((a) => { a.href = LOJA.instagram; });
navegar(true);
