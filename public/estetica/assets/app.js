/* Motor do modelo de estética: monta a página inteira a partir de CONFIG (index.html).
   Normalmente não precisa mexer aqui. Arquitetura portada de /dentista/assets/app.js. */
(function () {
'use strict';
const C = CONFIG;
const $ = (s, r = document) => r.querySelector(s);
const MARCA = /\[TROCAR\]/g;
const limpo = s => String(s == null ? '' : s).replace(MARCA, '').replace(/\s+/g, ' ').trim();
const movimento = matchMedia('(prefers-reduced-motion: reduce)');
const params = new URLSearchParams(location.search);
// ?limpo (ou ?sem-marcacoes) esconde a barra e as marcações; ?editar ou ?marcacoes já abre com os campos à mostra.
const modoLimpo = params.has('limpo') || params.has('sem-marcacoes');
const forcarCampos = params.has('editar') || params.has('marcacoes');
const previa = (C.modoPrevia || forcarCampos) && !modoLimpo;
const estado = { trat: '', periodo: '', ja: '' };
const waLinks = [];
const pendentes = new Set();

/* ---------- mídia do Google Flow (mesma convenção da pousada e do QA) ----------
   CONFIG.midiaFlow.arquivos diz o que já está em /estetica/assets/: true = tudo (com as variantes
   .hevc/.av1 e .avif/.webp); lista = só os caminhos listados, relativos a assets/ (ex. "cena/cena.mp4").
   Caminho em /estetica/assets/ que não consta: o site não pede o arquivo (nada de 404) e usa
   midiaFlow.reservas[caminho] (a foto atual equivalente) ou, sem reserva, o placeholder. */
const PREFIXO = '/estetica/assets/';
const fluxo = C.midiaFlow && typeof C.midiaFlow === 'object' ? C.midiaFlow : null;
const relativo = src => String(src).slice(PREFIXO.length);
const fluxoCompleto = !fluxo || fluxo.arquivos === true;
function disponivel(src) {
  if (!src) return false;
  if (fluxoCompleto || !String(src).startsWith(PREFIXO)) return true;
  return Array.isArray(fluxo.arquivos) && fluxo.arquivos.includes(relativo(src));
}
function midia(src) {
  if (!src || disponivel(src)) return src || '';
  return (fluxo.reservas || {})[relativo(src)] || '';
}

/* ---------- ícones (traço único, 1.4): só os controles da galeria ampliada. Nada de ícone decorativo. ---------- */
const ICONS = {
  close: '<path d="M6 6l12 12M18 6L6 18"/>',
  prev: '<path d="M15 5l-7 7 7 7"/>',
  next: '<path d="M9 5l7 7-7 7"/>'
};
const WA_PATH = 'M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413Z';

/* ---------- construtor de DOM (escapa tudo, sem innerHTML com dados) ---------- */
function add(el, kids) { kids.flat(Infinity).forEach(k => { if (k == null || k === false) return; el.append(k instanceof Node ? k : document.createTextNode(k)); }); }
function h(tag, attrs, ...kids) {
  const el = document.createElement(tag);
  if (attrs) for (const [k, v] of Object.entries(attrs)) {
    if (v == null || v === false) continue;
    if (k === 'html') el.innerHTML = v;
    else if (k.startsWith('on')) el.addEventListener(k.slice(2), v);
    else el.setAttribute(k, v === true ? '' : v);
  }
  add(el, kids); return el;
}
const icon = (n, cls) => h('span', { class: 'ico' + (cls ? ' ' + cls : ''), 'aria-hidden': 'true',
  html: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round">${ICONS[n] || ''}</svg>` });
const waIcon = () => h('span', { class: 'ico', 'aria-hidden': 'true', html: `<svg viewBox="0 0 24 24" fill="currentColor"><path d="${WA_PATH}"/></svg>` });

/* ---------- textos ---------- */
function vals() { const n = C.negocio; return { nome: limpo(n.nome), cidade: limpo(n.cidade), bairro: limpo(n.bairro), uf: limpo(n.uf) }; }
function fill(str, extra) {
  const v = Object.assign(vals(), extra || {});
  return String(str == null ? '' : str).replace(/\{(\w+)\}/g, (m, k) => (k in v ? limpo(v[k]) : m));
}
/* *palavra* continua aceito no CONFIG (compatibilidade), mas sai como texto normal, sem itálico nem cor. */
function rich(s) {
  const f = document.createDocumentFragment();
  f.append(String(s == null ? '' : s).replace(/\*([^*]+)\*/g, '$1'));
  return f;
}
const prosa = str => rich(fill(str));

/* tabular-nums só nos trechos de dígitos (horário, telefone, registro). */
function digitos(str) {
  return String(str == null ? '' : str).split(/(\d+(?:-\d+)*)/)
    .map((p, i) => (i % 2 ? h('span', { class: 'tnum' }, p) : p)).filter(p => p !== '');
}

/* ---------- módulos (flags dos planos) ---------- */
function on(mod) {
  const v = C.planos.modulos[mod];
  if (v === true || v === false) return v;
  const p = C.planos.presets[C.planos.ativo] || {};
  return !!p[mod];
}
const categoriasAtivas = () => (C.categorias || []).map(c => ({ nome: c.nome, foto: c.foto, alt: c.alt, posicao: c.posicao, itens: (c.tratamentos || []).filter(t => t && t.nome && t.oferece !== false) })).filter(c => c.nome && c.itens.length);

/* ---------- cores: tema, contraste ---------- */
const HEX = /^#([0-9a-f]{3}|[0-9a-f]{6})$/i;
const rgb = x => { let s = x.replace('#', ''); if (s.length === 3) s = [...s].map(c => c + c).join(''); const n = parseInt(s, 16); return [n >> 16 & 255, n >> 8 & 255, n & 255]; };
const lum = a => { const f = v => { v /= 255; return v <= .03928 ? v / 12.92 : Math.pow((v + .055) / 1.055, 2.4); }; return .2126 * f(a[0]) + .7152 * f(a[1]) + .0722 * f(a[2]); };
const ratio = (a, b) => { const x = lum(rgb(a)), y = lum(rgb(b)); return (Math.max(x, y) + .05) / (Math.min(x, y) + .05); };
const toHex = a => '#' + a.map(v => Math.round(v).toString(16).padStart(2, '0')).join('');
const mix = (a, b, t) => { const A = rgb(a), B = rgb(b); return toHex(A.map((v, i) => v * (1 - t) + B[i] * t)); };
const PADRAO = { primaria: '#5A2630', secundaria: '#DDD5CA', fundo: '#F3F2EF', texto: '#1C1A19' };
const cor = { ...PADRAO };
Object.keys(cor).forEach(k => { if (HEX.test(C.cores?.[k] || '')) cor[k] = C.cores[k]; else console.warn('[template] cor inválida em CONFIG.cores.' + k + ' — use HEX, ex. ' + PADRAO[k]); });

function contraste(bg, cores, minimo = 4.5) {
  const ideal = cores.find(c => ratio(bg, c) >= minimo);
  return ideal || cores.reduce((a, b) => ratio(bg, a) > ratio(bg, b) ? a : b);
}
/* Primeira cor da lista com contraste mínimo sobre TODOS os fundos dados (ex.: névoa e travertino). */
function contrasteEm(fundos, cores, minimo = 4.5) {
  return cores.find(c => fundos.every(bg => ratio(bg, c) >= minimo)) || contraste(fundos[0], cores, minimo);
}

/* Pedra (linhas) e texto secundário são tons fixos do "Ritual mineral"; se a paleta do cliente não comportar,
   caem para misturas do texto com o fundo, sempre com contraste suficiente. */
const PEDRA = '#8A8279', PEDRA_TEXTO = '#625B54', TRAVERTINO_CLARO = '#EAE5DE';
function aplicarTema() {
  const { primaria, secundaria, fundo, texto } = cor;
  const tinta = contraste(fundo, [texto, PADRAO.texto, '#000000']);
  const padrao = fundo.toUpperCase() === PADRAO.fundo && secundaria.toUpperCase() === PADRAO.secundaria;
  const travClaro = padrao ? TRAVERTINO_CLARO : mix(fundo, secundaria, .45);
  const pedra = ratio(fundo, PEDRA) >= 2 ? PEDRA : mix(fundo, tinta, .45);
  const ctaTexto = contraste(primaria, [fundo, '#FFFFFF', tinta, '#000000']);
  const tema = {
    primaria, secundaria, fundo, texto: tinta, pedra,
    'travertino-claro': travClaro,
    'texto-suave': contrasteEm([fundo, secundaria, travClaro], [PEDRA_TEXTO, mix(fundo, tinta, .7), mix(fundo, tinta, .82), tinta]),
    'texto-travertino': contraste(secundaria, [tinta, '#000000']),
    'cta-texto': ctaTexto,
    acento: contrasteEm([fundo, travClaro], [primaria, tinta]),
    foco: contraste(fundo, [primaria, tinta]),
    controle: contrasteEm([fundo, travClaro], [PEDRA, mix(fundo, tinta, .55), tinta], 3)
  };
  if (ratio(primaria, ctaTexto) < 4.5) console.warn('[template] A cor primária precisa ser escura: o texto dos botões fica abaixo de 4,5:1.');
  Object.entries(tema).forEach(([k, v]) => document.documentElement.style.setProperty('--' + k, v));
  const tc = $('meta[name="theme-color"]'); if (tc) tc.content = fundo;
  const ini = limpo(C.negocio.nome).toUpperCase().match(/^\p{L}/u)?.[0] || 'E';
  const fav = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><rect x="4" y="4" width="56" height="56" rx="3" fill="${primaria}"/><text x="32" y="44" font-family="Didot,'Bodoni 72',Georgia,serif" font-size="34" text-anchor="middle" fill="${ctaTexto}">${ini}</text></svg>`;
  const link = $('link[rel="icon"]'); if (link) link.href = 'data:image/svg+xml,' + encodeURIComponent(fav);
}

/* ---------- fotos e placeholders ---------- */
/* Foto pendente: plano liso de travertino com um rótulo pequeno. Sem viewBox, o rótulo fica com
   tamanho fixo em pixels em qualquer largura; a proporção vem do width/height do <img>. */
function placeholder() {
  const fundo = mix(cor.fundo, cor.secundaria, .72);
  const tinta = contraste(fundo, [PEDRA_TEXTO, mix(fundo, cor.texto, .7), cor.texto]);
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="100%" height="100%"><rect width="100%" height="100%" fill="${fundo}"/><text x="14" y="100%" dy="-14" font-family="system-ui,-apple-system,'Segoe UI',Roboto,Arial,sans-serif" font-size="12" font-weight="500" fill="${tinta}">Foto pendente</text></svg>`;
  return 'data:image/svg+xml,' + encodeURIComponent(svg);
}

/* foto(src, { alt, w, h, rotulo, eager, prioridade }) → <picture> (AVIF, WebP e o JPG) quando o src termina
   em .jpg; senão, o <img>. Formato moderno ausente: tenta o JPG. Arquivo ausente: placeholder (foto pendente). */
function foto(src, o = {}) {
  src = midia(src);
  const w = o.w || 1200, hh = o.h || 800, rotulo = o.rotulo || 'Foto';
  const img = h('img', { alt: limpo(o.alt) || rotulo, width: w, height: hh, decoding: 'async',
    loading: o.eager ? 'eager' : 'lazy', fetchpriority: o.eager ? (o.prioridade || 'high') : null });
  // posicao (CONFIG): ponto da foto que fica à mostra no recorte (object-position), ex. "62% 50%".
  if (o.posicao && CSS.supports('object-position', o.posicao)) img.style.objectPosition = o.posicao;
  const usarPlaceholder = () => {
    if ('pendente' in img.dataset) return;
    img.parentElement?.querySelectorAll('source').forEach(s => s.remove());
    img.src = placeholder();
    img.alt = 'Foto pendente: ' + rotulo;
    img.dataset.pendente = '';
    if (img.isConnected) atualizarPendencias();
  };
  if (!src) { usarPlaceholder(); return img; }
  if (!limpo(o.alt)) console.warn('[template] Foto sem alt no CONFIG: ' + src);
  if (/\[TROCAR\]/.test(o.alt || '')) pendentes.add(o.alt);
  const jpg = /\.jpe?g$/i;
  // Com midiaFlow.arquivos em lista, só pede as variantes .avif/.webp que estiverem listadas.
  const variantes = jpg.test(src) ? [['image/avif', src.replace(jpg, '.avif')], ['image/webp', src.replace(jpg, '.webp')]]
    .filter(([, v]) => disponivel(v)) : [];
  if (!variantes.length) {
    img.addEventListener('error', usarPlaceholder, { once: true });
    img.src = src;
    return img;
  }
  const pic = h('picture', null, variantes.map(([type, srcset]) => h('source', { type, srcset })), img);
  img.addEventListener('error', () => {
    const fontes = pic.querySelectorAll('source');
    if (!fontes.length) return usarPlaceholder();
    fontes.forEach(s => s.remove());
    img.src = src;
  });
  img.src = src;
  return pic;
}

/* ---------- WhatsApp ---------- */
const numero = String(C.whatsapp.numero || '').replace(/\D/g, '');
const numeroPendente = !numero || /^55\d{2}0{7,}$/.test(numero) || /^5500/.test(numero);
function detalhesFrase(comTrat) {
  if (!on('consultaRapida')) return '';
  const p = [];
  if (comTrat && estado.trat) p.push('Tenho interesse em: ' + estado.trat);
  if (estado.periodo) p.push('Prefiro o período da ' + estado.periodo.toLowerCase());
  if (estado.ja === 'sim') p.push('Já fiz esse tipo de procedimento antes');
  if (estado.ja === 'nao') p.push('Seria a minha primeira vez');
  return p.length ? ' ' + p.join('. ') + '.' : '';
}
// limpo() no fim: a cliente nunca recebe "[TROCAR]" (a contagem de pendências lê o CONFIG, não o link).
const waMsg = (tpl, extra, comTrat) => limpo(fill(tpl, extra).replaceAll('{detalhes}', detalhesFrase(comTrat)));
function waUrl(tpl, extra, comTrat) {
  return 'https://wa.me/' + numero + '?text=' + encodeURIComponent(waMsg(tpl, extra, comTrat));
}
/* Número de exemplo (modelo demonstrativo): os links do WhatsApp não abrem wa.me/55000…; mostram num diálogo
   a mensagem que seria enviada, com "Voltar ao site". Com o número real, abrem o WhatsApp normalmente. */
const DEMO_AVISO = ' (mostra a mensagem de exemplo)';
let demoDlg, demoMsg, demoOrigem;
function dialogoDemo() {
  if (demoDlg) return demoDlg;
  demoMsg = h('p');
  demoDlg = h('dialog', { class: 'wa-demo', id: 'wa-demo', 'aria-labelledby': 'wa-demo-t', 'aria-describedby': 'wa-demo-d' },
    h('h2', { id: 'wa-demo-t' }, 'Mensagem de exemplo'),
    h('p', { id: 'wa-demo-d', class: 'wa-demo-intro' },
      'Este modelo ainda não tem o WhatsApp do estúdio. No site publicado, o botão abre o WhatsApp com esta mensagem:'),
    h('blockquote', { class: 'wa-demo-msg' }, demoMsg),
    h('form', { method: 'dialog', class: 'wa-demo-acoes' }, h('button', { type: 'submit', class: 'btn', autofocus: true }, 'Voltar ao site')));
  // Foco preso no diálogo (Tab e Shift+Tab circulam entre os controles); Esc fecha (cancel nativo).
  demoDlg.addEventListener('keydown', e => {
    if (e.key !== 'Tab') return;
    const focaveis = [...demoDlg.querySelectorAll('button, a[href], [tabindex]:not([tabindex="-1"])')];
    const i = focaveis.indexOf(document.activeElement);
    e.preventDefault();
    focaveis[(i + (e.shiftKey ? -1 : 1) + focaveis.length) % focaveis.length]?.focus();
  });
  demoDlg.addEventListener('click', e => { if (e.target === demoDlg) demoDlg.close(); });
  // Ao fechar, o foco volta para o link que abriu o diálogo.
  demoDlg.addEventListener('close', () => { demoOrigem?.focus({ preventScroll: true }); demoOrigem = null; });
  document.body.append(demoDlg);
  return demoDlg;
}
function abrirDemo(l, origem) {
  const d = dialogoDemo();
  demoMsg.textContent = waMsg(l.tpl, l.extra, l.comTrat);
  demoOrigem = origem;
  if (!d.open) d.showModal();
}
function registra(a, tpl, extra, comTrat) {
  const l = { a, tpl: tpl || C.whatsapp.mensagem, extra: extra || {}, comTrat: comTrat !== false };
  waLinks.push(l);
  if (numeroPendente) {
    a.removeAttribute('target');
    a.removeAttribute('rel');
    a.setAttribute('aria-haspopup', 'dialog');
    a.querySelectorAll('.vh').forEach(s => { s.textContent = s.textContent.replace(/\s*\(abre[^)]*outra aba\)/, DEMO_AVISO); });
    a.addEventListener('click', e => { e.preventDefault(); abrirDemo(l, a); });
  }
  return a;
}
/* waBtn({ texto, cls, tpl, extra, comTrat }): botão que abre o WhatsApp com a mensagem montada. */
function waBtn(o) {
  const a = h('a', { class: 'btn ' + (o.cls || 'btn--cta'), href: '#', target: '_blank', rel: 'noopener noreferrer' },
    waIcon(), h('span', null, prosa(o.texto)), h('span', { class: 'vh' }, ' (abre o WhatsApp em outra aba)'));
  return registra(a, o.tpl, o.extra, o.comTrat ?? o.comTratamento);
}
function refreshWa() { waLinks.forEach(l => { l.a.href = numeroPendente ? '#wa-demo' : waUrl(l.tpl, l.extra, l.comTrat); }); }

/* ---------- contato, endereço ---------- */
/* Telefone de exemplo ((DD) 0000-0000): sem link e sem número na página até o estúdio informar o real. */
function telHref() {
  let d = String(C.contato.telefone || '').replace(/\D/g, '');
  if (!d || /^(?:55)?\d{2}0{8,9}$/.test(d)) return '';
  if (d.length <= 11) d = '55' + d;
  return 'tel:+' + d;
}
const contatoEmail = () => limpo(C.contato.email);
function mapsUrl() {
  if (C.links.googleMaps) return C.links.googleMaps;
  const n = C.negocio;
  const q = [limpo(n.rua), limpo(n.bairro), limpo(n.cidade), limpo(n.uf)].filter(Boolean).join(', ');
  return 'https://www.google.com/maps/search/?api=1&query=' + encodeURIComponent(q);
}
const enderecoLinhas = () => { const n = C.negocio; return [n.rua, h('br'), n.bairro, n.bairro ? ', ' : '', n.cidade, '/', n.uf, n.cep ? [h('br'), 'CEP ', digitos(n.cep)] : null]; };

/* ---------- peças de seção ----------
   secHead: título (h2) + introdução. classe 'cab-dupla' = título à esquerda e introdução à direita no desktop.
   sec: <section> com a .container. A classe do plano decide o fundo: sec--nevoa (fundo da página) ou
   sec--plano (travertino claro); duas seções seguidas do mesmo fundo ganham um fio entre elas (secoes.css). */
function secHead(id, titulo, intro, classe) {
  return h('div', { class: 'sec-head' + (classe ? ' ' + classe : '') },
    h('h2', { id: id + '-t' }, prosa(titulo)), intro ? h('p', { class: 'lead' }, prosa(intro)) : null);
}
function sec(id, cls, ...corpo) {
  return h('section', { id, class: 'sec ' + (cls || ''), 'aria-labelledby': id + '-t' }, h('div', { class: 'container' }, corpo));
}
function novoLink(url, ...kids) {
  return h('a', { href: url, target: '_blank', rel: 'noopener noreferrer' }, kids, h('span', { class: 'vh' }, ' (abre em outra aba)'));
}

/* Marca: "Lume" em Bodoni + descritor pequeno (negocio.assinatura). Com CONFIG.logo, o logotipo vem antes. */
function marca() {
  return h('a', { class: 'marca', href: '#hero' },
    C.logo ? h('img', { class: 'marca-logo', src: C.logo, width: 40, height: 40, alt: '' }) : null,
    h('span', { class: 'marca-nome' }, C.negocio.nome),
    C.negocio.assinatura ? h('span', { class: 'marca-desc' }, prosa(C.negocio.assinatura)) : null);
}

/* Barra fina do modelo demonstrativo, acima do cabeçalho (só na prévia). As marcações "Trocar" e o
   selo de pendências começam ocultos; o botão alterna a classe .campos-visiveis no <html>. */
const CHAVE_CAMPOS = 'estetica:campos-editaveis';
function barraDemo() {
  if (!previa) return;
  const raiz = document.documentElement;
  let visiveis = forcarCampos;
  if (!forcarCampos) {
    try { visiveis = localStorage.getItem(CHAVE_CAMPOS) === '1'; } catch { /* sem armazenamento: começa oculto */ }
  }
  // Até 480px só "Campos editáveis" aparece; o nome acessível continua sendo o rótulo completo.
  const longo = h('span', { class: 'demo-longo' });
  const botao = h('button', { type: 'button', class: 'demo-alterna' },
    longo, h('span', { class: 'demo-curto', 'aria-hidden': 'true' }, 'Campos editáveis'));
  const aplicar = () => {
    const rotulo = visiveis ? 'Ocultar campos editáveis' : 'Mostrar campos editáveis';
    raiz.classList.toggle('campos-visiveis', visiveis);
    longo.textContent = rotulo;
    botao.setAttribute('aria-label', rotulo);
    botao.setAttribute('aria-pressed', String(visiveis));
  };
  botao.addEventListener('click', () => {
    visiveis = !visiveis;
    aplicar();
    try { localStorage.setItem(CHAVE_CAMPOS, visiveis ? '1' : '0'); } catch { /* preferência só nesta visita */ }
  });
  aplicar();
  raiz.classList.add('tem-demo');
  $('#topo').prepend(h('div', { class: 'demo' },
    h('div', { class: 'container demo-in' },
      h('p', null, 'Modelo demonstrativo', h('span', { class: 'demo-a' }, ' de site para estúdios de estética'), '.',
        h('span', { class: 'demo-b' }, ' Estúdio fictício.')),
      botao)));
}

/* ---------- cabeçalho ---------- */
function cabecalho(navItens) {
  const topo = $('#topo');
  const links = navItens.map(n => h('a', { href: '#' + n.id }, prosa(n.label)));
  // O botão "Agendar avaliação" fica sempre no cabeçalho (no celular, compacto ao lado do Menu): o menu só lista as seções.
  const nav = h('nav', { id: 'menu', class: 'nav', 'aria-label': 'Seções da página' }, links);
  const toggle = h('button', { type: 'button', class: 'menu-toggle', 'aria-controls': 'menu', 'aria-expanded': 'false' },
    h('span', { class: 'menu-rotulo' }, 'Menu'), h('span', { class: 'menu-icon', 'aria-hidden': 'true' }));
  function menu(aberto, voltar = false) {
    topo.toggleAttribute('data-menu', aberto);
    toggle.setAttribute('aria-expanded', String(aberto));
    if (voltar) toggle.focus();
  }
  toggle.addEventListener('click', () => menu(!topo.hasAttribute('data-menu')));
  document.addEventListener('keydown', e => {
    if (e.key === 'Escape' && topo.hasAttribute('data-menu')) menu(false, true);
  });
  // Foco saiu do cabeçalho (Tab além do último item): fecha. Sem relatedTarget (clique em área não
  // focável, ou link que não recebe foco no Safari) quem fecha é o pointerdown abaixo; fechar aqui
  // esconderia o link antes do clique.
  topo.addEventListener('focusout', e => {
    if (topo.hasAttribute('data-menu') && e.relatedTarget && !topo.contains(e.relatedTarget)) menu(false);
  });
  links.forEach(link => link.addEventListener('click', () => {
    if (!topo.hasAttribute('data-menu')) return;
    menu(false);
    const destino = $(link.hash);
    if (!destino) return;
    destino.setAttribute('tabindex', '-1');
    destino.focus({ preventScroll: true });
  }));
  document.addEventListener('pointerdown', e => {
    if (topo.hasAttribute('data-menu') && !topo.contains(e.target)) menu(false);
  });
  const assinatura = marca();
  assinatura.addEventListener('click', () => menu(false));
  topo.append(h('div', { class: 'container topo-in' }, assinatura, navItens.length ? toggle : null, nav,
    waBtn({ texto: C.textos.botaoCurto, cls: 'btn--nav' })));
}

/* ---------- abertura (hero) ---------- */
/* Cena do CONFIG já resolvida pelo midiaFlow: vídeo que ainda não consta em arquivos é ignorado (nenhum
   pedido a arquivo inexistente; sem vídeo a abertura fica estática, sem fixar a rolagem); pôster e quadro
   final que não constam usam midiaFlow.reservas. As variantes .av1/.hevc/.avif/.webp são tentadas só quando
   constam em arquivos (createCena recebe disponivel() e filtra cada candidato, na ordem AV1 > HEVC > H.264 e
   AVIF > WebP > JPG). */
function resolverCena(c) {
  if (!c || c.ativa === false) return null;
  const v = src => disponivel(src) ? src : '';
  const r = { ...c,
    video: v(c.video), videoMobile: v(c.videoMobile), videoRetrato: v(c.videoRetrato), videoRetratoLeve: v(c.videoRetratoLeve),
    poster: midia(c.poster), posterRetrato: midia(c.posterRetrato), final: midia(c.final), finalRetrato: midia(c.finalRetrato),
    codecsModernos: c.codecsModernos ?? true, formatosModernos: c.formatosModernos ?? true };
  const algo = [r.video, r.videoMobile, r.videoRetrato, r.videoRetratoLeve, r.poster, r.posterRetrato, r.final, r.finalRetrato].some(Boolean);
  return algo ? r : null;
}
const cenaConfig = resolverCena(C.hero?.cena);
const cenaTemVideo = Boolean(cenaConfig && (cenaConfig.video || cenaConfig.videoMobile || cenaConfig.videoRetrato || cenaConfig.videoRetratoLeve));

/* O título (serviço + cidade), a linha de apoio e o botão ficam à mostra do primeiro ao último quadro da cena.
   heroFecho: linha curta que aparece sob os botões no fim da rolagem (só com o vídeo fixado no desktop). */
function hero() {
  const t = C.textos;
  const titulo = String(t.heroTitulo || '').split(/\r?\n/).filter(Boolean);
  const temTrat = on('tratamentos') && categoriasAtivas().length;
  const fecho = cenaTemVideo ? t.heroFecho : '';
  // Sem cena (ativa: false), hero.foto aparece fixa no painel; sem as duas, o texto ocupa a largura toda.
  const fotoFixa = !cenaConfig && C.hero?.foto
    ? foto(C.hero.foto, { alt: C.hero.alt, w: 1200, h: 1500, rotulo: 'Foto principal', eager: true }) : null;
  const temMidia = Boolean(cenaConfig || fotoFixa);
  const verTrat = () => temTrat ? h('a', { class: 'text-link', href: '#tratamentos' }, prosa(t.verTratamentos)) : null;
  return h('section', { class: 'hero' + (temMidia ? '' : ' hero--sem-midia'), id: 'hero', 'aria-labelledby': 'h1' },
    temMidia ? h('div', { class: 'hero-media', 'aria-hidden': cenaConfig ? 'true' : null },
      cenaConfig ? h('canvas', { id: 'cena' }) : fotoFixa) : null,
    h('div', { class: 'hero-texto' },
      h('div', { class: 'hero-palco' },
        h('div', { class: 'hero-principal' },
          h('h1', { id: 'h1' }, titulo.map((linha, i) => [i ? ' ' : '', h('span', null, prosa(linha))])),
          t.heroSubtitulo ? h('p', { class: 'hero-lead' }, prosa(t.heroSubtitulo)) : null,
          h('div', { class: 'hero-acoes' }, waBtn({ texto: t.botaoPrincipal }), verTrat()),
          fecho ? h('p', { class: 'hero-fecho', 'aria-hidden': 'true' }, prosa(fecho)) : null)),
      t.notaHero ? h('p', { class: 'hero-nota' }, prosa(t.notaHero)) : null),
    cenaTemVideo ? h('div', { class: 'hero-progresso', 'aria-hidden': 'true' }, h('span')) : null);
}

/* Faixa de fatos logo após a abertura: horário, bairro, formas de agendamento e responsável técnico.
   As colunas seguem a grade de 12 da página: --fatos = quantidade de colunas. */
function fatos() {
  const n = C.negocio, tel = telHref(), rt = C.responsavelTecnico || {};
  const hrs = (C.horarios || []).filter(x => x && (x.dias || x.horas));
  const fato = (rotulo, classe, ...valor) => h('div', { class: 'fato' + (classe ? ' ' + classe : '') },
    h('dt', null, rotulo), valor.filter(Boolean).map(v => h('dd', null, v)));
  const itens = [
    hrs.length ? fato('Horário', 'fato--horas', ...hrs.map(x => [fill(x.dias), ', ', h('span', { class: 'fato-hora' }, digitos(fill(x.horas)))])) : null,
    fato('Endereço', '', [n.bairro, ', ', n.cidade, '/', n.uf]),
    fato('Agendamento', 'fato--contato',
      registra(novoLink('#', 'WhatsApp')),
      tel ? h('a', { href: tel }, h('span', null, digitos(C.contato.telefone))) : null),
    rt.nome || rt.registro ? fato('Responsável técnico', 'fato--rt', rt.nome || null, rt.registro ? digitos(rt.registro) : null) : null
  ].filter(Boolean);
  return h('div', { class: 'fatos' },
    h('div', { class: 'container' },
      h('dl', { class: 'fatos-in', 'aria-label': 'Informações do estúdio', style: '--fatos:' + itens.length }, itens)));
}

/* ---------- dados repetidos entre seções ---------- */
/* Horários como tabela dia | horário (Onde estamos). Dígitos tabulares só no horário. */
function tabelaHorarios() {
  const itens = (C.horarios || []).filter(x => x && (x.dias || x.horas));
  if (!itens.length) return null;
  return h('dl', { class: 'horas' }, itens.map(x =>
    h('div', { class: 'horas-linha' }, h('dt', null, fill(x.dias)), h('dd', null, digitos(fill(x.horas))))));
}
/* Telefone e e-mail como links (o <span> mantém o espaço depois do DDD quando o link vira inline-flex). */
function contatos() {
  const tel = telHref(), email = contatoEmail();
  return [
    tel ? h('a', { href: tel }, h('span', null, digitos(C.contato.telefone))) : null,
    email ? h('a', { href: 'mailto:' + email }, C.contato.email) : null
  ].filter(Boolean);
}
/* Registro do responsável técnico: caixa de linha fina com o nome e o registro no conselho. */
function registro(classe) {
  const rt = C.responsavelTecnico || {};
  if (!rt.nome && !rt.registro) return null;
  return h('dl', { class: 'registro' + (classe ? ' ' + classe : '') },
    rt.nome ? h('div', null, h('dt', null, 'Responsável técnico'), h('dd', null, rt.nome)) : null,
    rt.registro ? h('div', null, h('dt', null, 'Registro'), h('dd', null, digitos(rt.registro))) : null);
}

/* ---------- tratamentos: seletor Facial | Corporal | Depilação + índice em linhas ----------
   O seletor é controlado só pela visitante (abas acessíveis, setas, Home/End; nada troca sozinho).
   Cada categoria mostra UMA foto 4:5 à esquerda e o índice à direita. A linha inteira abre o WhatsApp
   com o tratamento preenchido (o link fica no nome e se estende pela linha) e também deixa o tratamento
   escolhido no formulário do fecho (#f-trat). */
function tratamentos() {
  const cats = categoriasAtivas();
  if (!on('tratamentos') || !cats.length) return null;
  const tx = C.textos, comLink = on('linksTratamento');
  const acao = limpo(tx.botaoTratamento) || 'Agendar avaliação';
  // Uma categoria só: sem barra de abas, a foto e a lista entram como conteúdo normal (sem tabpanel órfão).
  const temAbas = cats.length > 1;
  const abas = [], paineis = [];
  const seletor = h('div', { class: 'seletor', role: 'tablist', 'aria-label': 'Categorias de tratamento' });
  const seleciona = (i, foco) => {
    abas.forEach((aba, j) => { aba.setAttribute('aria-selected', String(i === j)); aba.tabIndex = i === j ? 0 : -1; });
    paineis.forEach((painel, j) => { painel.hidden = i !== j; });
    if (foco) abas[i].focus();
  };
  // O tratamento clicado também fica escolhido no formulário do fecho (se o módulo consultaRapida estiver ligado).
  const preencher = nome => {
    const sel = $('#f-trat');
    if (!sel || ![...sel.options].some(o => o.value === nome)) return;
    sel.value = nome;
    sel.dispatchEvent(new Event('change'));
  };
  cats.forEach((c, i) => {
    if (temAbas) {
      const aba = h('button', { type: 'button', role: 'tab', class: 'seletor-aba', id: 'aba-' + i, 'aria-controls': 'painel-' + i,
        'aria-selected': String(i === 0), tabindex: i === 0 ? 0 : -1, onclick: () => seleciona(i, false) }, prosa(c.nome));
      aba.addEventListener('keydown', e => {
        const destino = { ArrowRight: (i + 1) % cats.length, ArrowLeft: (i + cats.length - 1) % cats.length, Home: 0, End: cats.length - 1 }[e.key];
        if (destino !== undefined) { e.preventDefault(); seleciona(destino, true); }
      });
      abas.push(aba);
      seletor.append(aba);
    }
    const fotoCat = c.foto ? h('figure', { class: 'trat-foto' },
      foto(c.foto, { alt: c.alt, posicao: c.posicao, w: 1200, h: 1500, rotulo: 'Foto da categoria ' + limpo(c.nome) })) : null;
    const lista = h('ul', { class: 'trat-lista' + (comLink ? ' trat-lista--links' : ''), role: 'list' }, c.itens.map(item => {
      const nome = limpo(fill(item.nome));
      let titulo = prosa(item.nome);
      if (comLink) {
        titulo = h('a', { class: 'trat-link', href: '#', target: '_blank', rel: 'noopener noreferrer',
          'aria-describedby': 'trat-acao-desc', onclick: () => preencher(nome) }, titulo);
        registra(titulo, C.whatsapp.mensagemTratamento, { tratamento: nome }, false);
      }
      return h('li', { class: 'trat' },
        h('h3', { class: 'trat-nome' }, titulo),
        item.texto ? h('p', { class: 'trat-texto' }, prosa(item.texto)) : null,
        comLink ? h('span', { class: 'trat-acao', 'aria-hidden': 'true' }, h('span', { class: 'trat-acao-txt' }, acao), waIcon()) : null);
    }));
    // Painel com links: o foco vai direto para os tratamentos. Sem links, o painel recebe o foco (padrão de abas).
    paineis.push(h('div', { role: temAbas ? 'tabpanel' : null, class: 'painel' + (fotoCat ? '' : ' painel--sem-foto'),
      id: temAbas ? 'painel-' + i : null, 'aria-labelledby': temAbas ? 'aba-' + i : null,
      tabindex: temAbas && !comLink ? 0 : null, hidden: i !== 0 }, fotoCat, lista));
  });
  return sec('tratamentos', 'sec-tratamentos sec--nevoa',
    h('div', { class: 'trat-in' + (cats.some(c => c.foto) ? '' : ' trat-in--sem-foto') },
      secHead('tratamentos', tx.tratamentosTitulo, tx.tratamentosIntro),
      temAbas ? seletor : null,
      paineis),
    comLink ? h('span', { id: 'trat-acao-desc', hidden: true }, acao, ' pelo WhatsApp',
      numeroPendente ? DEMO_AVISO : ' (abre em outra aba)') : null);
}

/* ---------- avaliação: trilho 1-2-3 com fio horizontal, sobre o plano de travertino claro ---------- */
function passosAvaliacao() {
  const p = (C.passosAvaliacao || []).filter(s => s && (s.titulo || s.texto)).slice(0, 3);
  if (!on('passosAvaliacao') || !p.length) return null;
  return sec('avaliacao', 'sec-avaliacao sec--plano',
    secHead('avaliacao', C.textos.avaliacaoTitulo, C.textos.avaliacaoIntro, 'cab-dupla'),
    h('ol', { class: 'trilho', role: 'list', style: '--paradas:' + p.length }, p.map((s, i) => h('li', { class: 'parada' },
      h('span', { class: 'parada-num tnum', 'aria-hidden': 'true' }, String(i + 1)),
      h('h3', null, prosa(s.titulo)),
      s.texto ? h('p', null, prosa(s.texto)) : null))));
}

/* ---------- sobre: composição editorial com a sala (ampla) e um detalhe (menor), texto curto e o registro ----------
   sobre.foto = foto ampla 3:2; sobre.detalhe = foto menor 3:2 (opcional). foto: false = sem fotos. */
function sobre() {
  const s = C.sobre;
  if (!on('sobre') || !s || !(s.paragrafos || []).length) return null;
  const fotos = s.foto === false ? [] : [
    s.foto ? h('figure', { class: 'sobre-foto sobre-foto--ampla' }, foto(s.foto, { alt: s.alt, posicao: s.posicao, w: 1800, h: 1200, rotulo: 'Sala do estúdio' })) : null,
    s.detalhe ? h('figure', { class: 'sobre-foto sobre-foto--detalhe' }, foto(s.detalhe, { alt: s.detalheAlt, posicao: s.detalhePosicao, w: 1800, h: 1200, rotulo: 'Detalhe do estúdio' })) : null
  ].filter(Boolean);
  const [abre, ...resto] = s.paragrafos;
  return sec('sobre', 'sec-sobre sec--nevoa',
    h('div', { class: 'sobre-in sobre-in--' + fotos.length },
      fotos,
      h('div', { class: 'sobre-texto' },
        h('h2', { id: 'sobre-t' }, prosa(s.titulo)),
        h('p', { class: 'sobre-abre' }, prosa(abre)),
        resto.map(p => h('p', { class: 'sobre-corpo' }, prosa(p))),
        s.assinatura ? h('p', { class: 'sobre-assinatura' }, prosa(s.assinatura)) : null,
        registro('sobre-registro'))));
}

/* Iniciais para o cartão sem foto: ignora [TROCAR], "Dra.", "Dr." e partículas (de, da, dos...). */
function iniciais(nome) {
  const partes = limpo(nome).replace(/^(dr\(a\)|drª|dra|dr)\.?\s+/i, '').split(/\s+/)
    .filter(p => /\p{L}/u.test(p) && !/^(d[aeo]s?|e)$/i.test(p));
  const letra = p => p.match(/\p{L}/u)[0].toUpperCase();
  if (!partes.length) return '';
  return partes.length > 1 ? letra(partes[0]) + letra(partes[partes.length - 1]) : letra(partes[0]);
}

/* ---------- profissionais: índice em linhas (nome | cargo | registro), como o índice de tratamentos ----------
   foto "" = quadrado de travertino com as iniciais; foto com URL = retrato 4:5; foto false = só o texto. */
function profissionais() {
  const l = (C.profissionais || []).filter(p => p && p.nome);
  if (!on('profissionais') || !l.length) return null;
  return sec('profissionais', 'sec-profs sec--nevoa',
    secHead('profissionais', C.textos.profissionaisTitulo, C.textos.profissionaisIntro, 'cab-dupla'),
    h('ul', { class: 'profs', role: 'list' }, l.map(p => h('li', { class: 'prof' + (p.foto ? ' prof--foto' : p.foto === false ? ' prof--texto' : '') },
      p.foto === false ? null : p.foto
        ? h('figure', { class: 'prof-foto' }, foto(p.foto, { alt: p.alt || p.nome, w: 1200, h: 1500, rotulo: 'Retrato de ' + (limpo(p.nome) || 'profissional') }))
        : h('div', { class: 'prof-foto prof-foto--iniciais', 'aria-hidden': 'true' }, h('span', { class: 'prof-iniciais' }, iniciais(p.nome))),
      h('div', { class: 'prof-txt' },
        h('h3', null, prosa(p.nome)),
        p.bio ? h('p', { class: 'prof-bio' }, prosa(p.bio)) : null),
      p.cargo ? h('p', { class: 'prof-cargo' }, prosa(p.cargo)) : null,
      p.registro ? h('p', { class: 'prof-reg' }, digitos(fill(p.registro))) : null))));
}

/* ---------- galeria: mosaico 8 + 4 / 4 + 8, sem legenda sob as fotos ----------
   Posições 1 e 4 (5 e 8...) ficam largas (3:2, 8 colunas); 2 e 3 (6 e 7...) altas (4 colunas, altura da linha).
   Com quantidade ímpar, a última foto ocupa a largura toda. "Imagens ilustrativas" fica só na introdução. */
let lbItens = [];
function galeria() {
  const lista = (Array.isArray(C.galeria) ? C.galeria : []).filter(g => g && typeof g === 'object' && g.src);
  if (!on('galeria') || !lista.length) return null;
  const usaLb = on('lightbox');
  lbItens = [];
  const tiles = lista.map((g, i) => {
    const forma = lista.length % 2 && i === lista.length - 1 ? 'inteiro' : i % 4 === 0 || i % 4 === 3 ? 'largo' : 'alto';
    const rotulo = limpo(g.rotulo) || 'Foto do estúdio';
    const img = foto(g.src, { alt: g.alt, posicao: g.posicao, w: forma === 'alto' ? 1200 : 1800, h: forma === 'alto' ? 1500 : 1200, rotulo });
    const src = midia(g.src);
    if (usaLb && src) {
      const idx = lbItens.length;
      lbItens.push({ src, alt: limpo(g.alt) || rotulo, legenda: limpo(fill(g.legenda)), w: 1800, h: 1200 });
      return h('figure', { class: 'gal-item gal-item--' + forma },
        h('button', { type: 'button', class: 'gal-zoom', 'aria-label': 'Ampliar foto: ' + (limpo(g.alt) || rotulo), onclick: () => abrirLb(idx) }, img));
    }
    return h('figure', { class: 'gal-item gal-item--' + forma }, img);
  });
  return sec('galeria', 'sec-galeria sec--plano',
    secHead('galeria', C.textos.galeriaTitulo, C.textos.galeriaIntro, 'cab-dupla'),
    h('div', { class: 'gal' }, tiles));
}

/* ---------- relatos reais (some sozinha se a lista estiver vazia) ---------- */
function avaliacoes() {
  const l = (C.avaliacoes || []).filter(a => a && a.texto);
  if (!on('avaliacoes') || !l.length) return null;
  return sec('depoimentos', 'sec-relatos sec--nevoa',
    secHead('depoimentos', C.textos.avaliacoesTitulo, C.textos.avaliacoesIntro, 'cab-dupla'),
    h('ul', { class: 'relatos' + (l.length === 1 ? ' relatos--um' : ''), role: 'list' }, l.map(a => h('li', null, h('figure', { class: 'relato' },
      h('blockquote', null, h('p', null, '“', prosa(a.texto), '”')),
      h('figcaption', null, a.autor ? h('span', { class: 'relato-autor' }, prosa(a.autor)) : null,
        a.origem ? h('span', { class: 'relato-origem' }, prosa(a.origem)) : null,
        a.link ? novoLink(a.link, 'Ver relato original') : null))))));
}

/* ---------- dúvidas: título e botão à esquerda, acordeão de fios com +/− fino à direita ---------- */
function faq() {
  const itens = (C.faq || []).filter(f => f && f.p);
  if (!on('faq') || !itens.length) return null;
  return sec('perguntas', 'sec-faq sec--nevoa',
    h('div', { class: 'faq-in' },
      h('div', { class: 'faq-info' },
        secHead('perguntas', C.textos.faqTitulo, C.textos.faqIntro),
        waBtn({ texto: C.textos.faqBotao, cls: 'btn--linha' })),
      h('div', { class: 'faq' }, itens.map(f => h('details', { name: 'faq' },
        h('summary', null, h('span', { class: 'faq-p' }, prosa(f.p)), h('span', { class: 'faq-sinal', 'aria-hidden': 'true' })),
        h('div', { class: 'faq-r' }, h('p', null, prosa(f.r))))))));
}

/* ---------- onde estamos: endereço (rua e bairro), horários em tabela, contato e a rota ----------
   Com mapaEmbed (módulo mapa), o mapa entra à direita. Sem ele, nada de desenho de mapa: só o link da rota. */
function localizacao() {
  if (!on('localizacao')) return null;
  const n = C.negocio, tabela = tabelaHorarios(), contato = contatos();
  const bloco = (titulo, classe, ...conteudo) => h('div', { class: 'local-bloco' + (classe ? ' ' + classe : '') }, h('h3', null, titulo), conteudo);
  const embed = on('mapa') && C.links.mapaEmbed;
  const mapa = embed ? h('div', { class: 'mapa' }, h('iframe', {
    src: C.links.mapaEmbed, title: 'Mapa com a localização de ' + limpo(n.nome), loading: 'lazy', referrerpolicy: 'no-referrer-when-downgrade', allowfullscreen: true })) : null;
  return sec('localizacao', 'sec-local sec--plano',
    h('div', { class: 'local' + (mapa ? ' local--mapa' : '') },
      h('div', { class: 'local-info' },
        secHead('localizacao', C.textos.localTitulo),
        h('div', { class: 'local-blocos' },
          bloco('Endereço', '', h('p', null, enderecoLinhas()),
            h('p', { class: 'local-rota' }, h('a', { class: 'text-link', href: mapsUrl(), target: '_blank', rel: 'noopener noreferrer' },
              'Ver rota no Google Maps', h('span', { class: 'vh' }, ' (abre em outra aba)')))),
          tabela ? bloco('Horário de atendimento', '', tabela) : null,
          contato.length ? bloco('Contato', 'local-contato', contato.map(a => h('p', null, a))) : null)),
      mapa));
}

/* ---------- formulário curto do fecho: tratamento, período e primeira vez entram na mensagem do WhatsApp ---------- */
function consultaRapida() {
  if (!on('consultaRapida')) return null;
  const tx = C.textos;
  const sel = h('select', { id: 'f-trat' }, h('option', { value: '' }, 'Escolha um tratamento'),
    categoriasAtivas().map(c => h('optgroup', { label: limpo(c.nome) },
      c.itens.map(t => { const nome = limpo(fill(t.nome)); return h('option', { value: nome }, nome); }))),
    h('option', { value: 'avaliação geral' }, 'Ainda não sei, quero uma avaliação'));
  const resumo = h('p', { role: 'status' });
  const limpar = h('button', { type: 'reset', hidden: true }, 'Limpar escolhas');
  function sincronizar() {
    const texto = [estado.trat, estado.periodo, { sim: 'Já fez antes', nao: 'Primeira vez' }[estado.ja]].filter(Boolean).join(', ');
    resumo.textContent = texto ? 'Na mensagem: ' + texto + '.' : '';
    limpar.hidden = !texto;
    refreshWa();
  }
  sel.addEventListener('change', () => { estado.trat = sel.value; sincronizar(); });
  const grupo = (nome, legenda, opcoes, chave) => h('fieldset', { class: 'grupo' }, h('legend', null, legenda),
    h('div', { class: 'opcoes' }, opcoes.map(([valor, texto]) => h('label', { class: 'opcao' },
      h('input', { type: 'radio', name: nome, value: valor, onchange: () => { estado[chave] = valor; sincronizar(); } }), h('span', null, texto)))));
  const periodos = (C.periodos || []).filter(Boolean);
  const form = h('form', { class: 'consulta-form', 'aria-labelledby': 'consulta-t', onsubmit: e => e.preventDefault(), onreset: () => {
    Object.assign(estado, { trat: '', periodo: '', ja: '' });
    // O reset limpa os campos depois do evento: sincroniza no quadro seguinte.
    requestAnimationFrame(() => { sincronizar(); sel.focus(); });
  } },
    h('div', { class: 'campo' }, h('label', { for: 'f-trat' }, 'Tratamento de interesse'), sel),
    h('div', { class: 'consulta-opcoes' },
      periodos.length ? grupo('periodo', 'Período preferido', periodos.map(p => [p, p]), 'periodo') : null,
      grupo('ja', 'Primeira vez neste tratamento?', [['nao', 'Sim'], ['sim', 'Não, já fiz antes']], 'ja')),
    h('div', { class: 'consulta-status' }, resumo, limpar),
    waBtn({ texto: tx.botaoPrincipal, cls: 'btn--claro' }));
  return h('div', { class: 'consulta', id: 'consulta' },
    h('h3', { id: 'consulta-t', class: 'consulta-titulo' }, prosa(tx.consultaTitulo)),
    tx.consultaIntro ? h('p', { class: 'consulta-intro' }, prosa(tx.consultaIntro)) : null,
    form);
}

/* Imagem de fundo com AVIF/WebP quando o src termina em .jpg, as variantes constam em midiaFlow.arquivos
   e o navegador aceita image-set com type(). */
function imagemFundo(src) {
  const jpg = /\.jpe?g$/i, u = x => 'url(' + JSON.stringify(x) + ')';
  const variantes = jpg.test(src) ? [['avif', 'image/avif'], ['webp', 'image/webp']]
    .map(([ext, tipo]) => [src.replace(jpg, '.' + ext), tipo]).filter(([v]) => disponivel(v)) : [];
  if (!variantes.length || !window.CSS?.supports?.('background-image', 'image-set(url("a.avif") type("image/avif"))')) return u(src);
  return 'image-set(' + [...variantes, [src, 'image/jpeg']].map(([v, tipo]) => u(v) + ' type("' + tipo + '")').join(', ') + ')';
}

/* ---------- fecho: faixa vinho, formulário curto à esquerda e o quadro final da cena à direita (borda nítida) ----------
   #agendar recebe --quadro-final (url do último quadro da cena, vindo de iniciarCena) e --quadro-retrato
   (o quadro final em retrato). Se a faixa se aproximar antes disso (ou sem vídeo), usa CONFIG.hero.cena. */
function ctaFinal() {
  const tx = C.textos, consulta = consultaRapida(), contato = contatos();
  const s = sec('agendar', 'sec-final' + (consulta ? ' sec-final--consulta' : ''),
    h('div', { class: 'final-in' },
      secHead('agendar', tx.ctaFinalTitulo, tx.ctaFinalTexto),
      consulta || waBtn({ texto: tx.botaoPrincipal, cls: 'btn--claro' }),
      contato.length ? h('div', { class: 'final-contato' }, contato) : null));
  s.dataset.tom = 'escura';
  const cena = cenaConfig;
  if (cena?.final || cena?.finalRetrato) s.prepend(h('div', { class: 'final-quadro', 'aria-hidden': 'true' }));
  if (cena?.final && 'IntersectionObserver' in window) {
    const io = new IntersectionObserver(([e]) => {
      if (!e.isIntersecting) return;
      io.disconnect();
      if (cena.finalRetrato) s.style.setProperty('--quadro-retrato', imagemFundo(cena.finalRetrato));
      if (s.style.getPropertyValue('--quadro-final')) return;
      const src = matchMedia('(orientation: portrait)').matches && cena.finalRetrato || cena.final;
      s.style.setProperty('--quadro-final', 'url(' + JSON.stringify(src) + ')');
    }, { rootMargin: '900px 0px' });
    io.observe(s);
  }
  return s;
}

/* ---------- rodapé: 4 colunas + bloco legal ---------- */
function registroRT(classe) {
  const rt = C.responsavelTecnico || {};
  if (!rt.nome && !rt.registro) return h('span', { class: classe });
  // Registro de exemplo (00000) identificado como demonstrativo enquanto o estúdio não informa o real.
  const exemplo = /(?:^|\D)0{5,}(?:\D|$)/.test(limpo(rt.registro));
  return h('p', { class: 'registro-rt ' + classe },
    h('span', { class: 'rt-rotulo' }, 'Responsável técnico'),
    rt.nome ? h('strong', null, rt.nome) : null,
    rt.registro ? h('span', null, digitos(rt.registro), exemplo ? h('span', { class: 'rt-exemplo' }, ' (registro demonstrativo)') : null) : null);
}
function rodape() {
  const f = C.rodape || {}, tel = telHref(), email = contatoEmail();
  const redes = on('instagram') ? [[C.links.instagram, 'Instagram'], [C.links.facebook, 'Facebook']].filter(([url]) => url) : [];
  const horas = (C.horarios || []).filter(x => x && (x.dias || x.horas));
  const coluna = (titulo, itens) => h('div', { class: 'rodape-col' }, h('h2', null, titulo),
    h('ul', { role: 'list' }, itens.filter(Boolean).map(x => h('li', null, x))));
  $('#rodape').append(h('div', { class: 'container' },
    h('div', { class: 'rodape-in' },
      h('div', { class: 'rodape-marca' }, marca(), f.frase ? h('p', { class: 'rodape-frase' }, prosa(f.frase)) : null),
      coluna('Contato', [
        registra(novoLink('#', 'Agendar pelo WhatsApp')),
        tel ? h('a', { href: tel }, h('span', null, digitos(C.contato.telefone))) : null,
        email ? h('a', { href: 'mailto:' + email }, C.contato.email) : null,
        ...redes.map(([url, nome]) => novoLink(url, nome))]),
      coluna('Endereço', [h('span', null, enderecoLinhas()), novoLink(mapsUrl(), 'Ver no mapa')]),
      horas.length ? coluna('Horário', horas.map(x => h('span', { class: 'rodape-hora' },
        h('span', null, fill(x.dias)), h('span', null, digitos(fill(x.horas)))))) : null),
    h('div', { class: 'rodape-registro' },
      registroRT('rt-rodape'),
      h('p', { class: 'rodape-legal' },
        f.razaoSocial ? h('span', null, prosa(f.razaoSocial)) : null,
        f.cnpj ? h('span', null, 'CNPJ ', digitos(f.cnpj)) : null)),
    h('div', { class: 'rodape-base' },
      h('span', null, '© ' + new Date().getFullYear(), ' ', C.negocio.nome),
      f.credito ? (f.creditoUrl ? novoLink(f.creditoUrl, f.credito) : h('span', null, f.credito)) : null)));
}

/* ---------- botão flutuante ---------- */
function flutuante() {
  if (!on('botaoFlutuante')) return;
  const a = $('#flutuante');
  a.append(waIcon(), h('span', { class: 'vh' }, limpo(C.textos.botaoCurto) + ' (abre o WhatsApp em outra aba)'));
  // Sai de [hidden] já oculto por data-oculto; comportamentos() mostra e esconde com transição curta.
  a.setAttribute('data-oculto', '');
  a.hidden = false;
  registra(a);
}

/* ---------- lightbox ---------- */
let lbI = 0;
function abrirLb(i) { const d = $('#lightbox'); lbI = i; mostrarLb(); if (!d.open) d.showModal(); }
function mostrarLb() {
  const d = $('#lightbox'), it = lbItens[lbI]; if (!it) return;
  const img = $('img', d), jpg = /\.jpe?g$/i.test(it.src);
  d.querySelectorAll('source').forEach(s => {
    if (jpg) s.srcset = it.src.replace(/\.jpe?g$/i, '.' + s.dataset.formato); else s.removeAttribute('srcset');
  });
  img.width = it.w; img.height = it.h; img.src = it.src; img.alt = it.alt;
  $('figcaption', d).textContent = it.legenda || '';
  d.setAttribute('aria-label', 'Galeria de fotos, foto ' + (lbI + 1) + ' de ' + lbItens.length);
}
function iniciarLb() {
  const d = $('#lightbox');
  const img = h('img', { alt: '', decoding: 'async' });
  // Mesmo esquema de foto(): AVIF, WebP e o JPG; formato moderno ausente cai para o JPG.
  img.addEventListener('error', () => {
    const fontes = [...d.querySelectorAll('source[srcset]')];
    if (!fontes.length) return;
    fontes.forEach(s => s.removeAttribute('srcset'));
    img.src = lbItens[lbI]?.src || '';
  });
  $('figure', d).prepend(h('picture', null,
    h('source', { type: 'image/avif', 'data-formato': 'avif' }),
    h('source', { type: 'image/webp', 'data-formato': 'webp' }), img));
  $('[data-lb=prev]', d).hidden = $('[data-lb=next]', d).hidden = lbItens.length < 2;
  $('[data-lb=x]', d).append(icon('close')); $('[data-lb=prev]', d).append(icon('prev')); $('[data-lb=next]', d).append(icon('next'));
  const nav = k => { lbI = (lbI + k + lbItens.length) % lbItens.length; mostrarLb(); };
  d.addEventListener('click', e => { const b = e.target.closest('[data-lb]'); if (b) { const k = b.dataset.lb; if (k === 'x') d.close(); else nav(k === 'next' ? 1 : -1); } else if (e.target === d) d.close(); });
  d.addEventListener('keydown', e => { if (e.key === 'ArrowRight') nav(1); if (e.key === 'ArrowLeft') nav(-1); });
  let x0 = null;
  d.addEventListener('touchstart', e => { x0 = e.changedTouches[0].clientX; }, { passive: true });
  d.addEventListener('touchend', e => { if (x0 == null) return; const dx = e.changedTouches[0].clientX - x0; if (Math.abs(dx) > 50) nav(dx < 0 ? 1 : -1); x0 = null; }, { passive: true });
}

/* ---------- SEO: head + JSON-LD ---------- */
function metaSet(sel, attr, val) { const m = $(sel); if (m && val) m.setAttribute(attr, val); }
function seo() {
  const s = C.seo, titulo = fill(s.titulo), desc = fill(s.descricao);
  document.title = limpo(titulo);
  metaSet('meta[name="description"]', 'content', desc);
  metaSet('meta[property="og:title"]', 'content', titulo);
  metaSet('meta[property="og:description"]', 'content', desc);
  metaSet('meta[property="og:site_name"]', 'content', C.negocio.nome);
  if (s.urlSite) { metaSet('link[rel="canonical"]', 'href', s.urlSite); metaSet('meta[property="og:url"]', 'content', s.urlSite); }
  if (s.imagemOg) metaSet('meta[property="og:image"]', 'content', s.imagemOg);
}
function jsonld() {
  const n = C.negocio, abs = u => /^https?:\/\//.test(u || '') ? u : undefined, completo = on('jsonLdCompleto');
  const horas = (C.horariosSchema || []).filter(x => x && x.abre && x.fecha && (x.dias || []).length)
    .map(x => ({ '@type': 'OpeningHoursSpecification', dayOfWeek: x.dias, opens: x.abre, closes: x.fecha }));
  const cats = categoriasAtivas(), profs = (C.profissionais || []).filter(p => p && p.nome);
  const o = {
    '@context': 'https://schema.org', '@type': n.tipoSchema || 'HealthAndBeautyBusiness',
    name: limpo(n.nome), description: limpo(fill(C.seo.descricao)), url: abs(C.seo.urlSite),
    image: abs(C.seo.imagemOg) || abs(C.hero?.foto) || abs(C.sobre?.foto),
    telephone: numeroPendente ? undefined : '+' + numero,
    email: contatoEmail() || undefined,
    address: { '@type': 'PostalAddress', streetAddress: limpo(n.rua), addressLocality: limpo(n.cidade), addressRegion: limpo(n.uf), postalCode: limpo(n.cep), addressCountry: 'BR' },
    geo: n.coordenadas ? { '@type': 'GeoCoordinates', latitude: n.coordenadas.lat, longitude: n.coordenadas.lng } : undefined,
    hasMap: mapsUrl(),
    openingHoursSpecification: horas.length ? horas : undefined,
    sameAs: [C.links.instagram, C.links.facebook].filter(Boolean),
    hasOfferCatalog: completo && on('tratamentos') && cats.length ? { '@type': 'OfferCatalog', name: 'Tratamentos',
      itemListElement: cats.map(c => ({ '@type': 'OfferCatalog', name: limpo(c.nome),
        itemListElement: c.itens.map(t => ({ '@type': 'Offer', itemOffered: { '@type': 'Service', name: limpo(fill(t.nome)), description: limpo(fill(t.texto)) || undefined } })) })) } : undefined,
    employee: completo && on('profissionais') && profs.length ? profs.map(p => ({ '@type': 'Person', name: limpo(p.nome), jobTitle: limpo(p.cargo) || undefined, identifier: limpo(p.registro) || undefined })) : undefined
  };
  if (!o.sameAs.length) delete o.sameAs;
  $('#schema-estetica').textContent = JSON.stringify(o);
}

/* ---------- cena por rolagem (pin GSAP + scrub em canvas) ----------
   Modos: 'video' (rede e tela permitem: o MP4 carrega com a página livre e o pin só entra depois do
   'loadeddata') ou 'final' (Save-Data, 2G, movimento reduzido, tela baixa, falha de decodificação ou sem
   vídeo: o último quadro fica estático e a página rola normalmente, sem pin). */
function iniciarCena() {
  const canvas = $('#cena');
  if (!canvas) return;
  const heroEl = $('#hero'), progresso = $('.hero-progresso span'), final = $('#agendar');
  const observaHero = 'IntersectionObserver' in window;
  let cena, tween, modulo, geracao = 0, pertoDoHero = !observaHero;
  let paginaCarregada = document.readyState === 'complete', midiaAgendada = false;
  let videoPronto = false, falhaVideo = false, modoCena = '', esperaTopo = false;
  const { gsap, ScrollTrigger } = window;
  if (gsap && ScrollTrigger) {
    gsap.registerPlugin(ScrollTrigger);
    ScrollTrigger.config({ ignoreMobileResize: true });
  }
  function atualizar(p) {
    cena?.setProgress(p);
    if (progresso) progresso.style.transform = 'scaleX(' + p + ')';
    if (tween) heroEl.dataset.etapa = p < .81 ? 'principal' : 'encerramento';
    else delete heroEl.dataset.etapa;
  }
  function agendarMidia() {
    if (!cena || !paginaCarregada || !pertoDoHero || document.hidden || midiaAgendada || movimento.matches) return;
    midiaAgendada = true;
    const carregar = () => {
      midiaAgendada = false;
      if (pertoDoHero && !document.hidden && !movimento.matches) cena?.carregarMidia();
    };
    if (typeof requestIdleCallback === 'function') requestIdleCallback(carregar);
    else setTimeout(carregar, 800);
  }
  function sincronizar() {
    if (pertoDoHero && !document.hidden) {
      cena?.start();
      agendarMidia();
    } else cena?.stop();
  }
  // Mesma condição do CSS: celular e tablet em pé empilham texto e cena (styles.css, abertura).
  const empilhado = matchMedia('(width < 700px), (orientation: portrait) and (width <= 900px)');
  const painel = $('.hero-media', heroEl);
  // Desktop: o hero inteiro cabe na tela e fixa no topo. Empilhado: o texto vem antes e a cena ocupa a altura
  // da tela abaixo do cabeçalho (vídeo em retrato); o hero fixa quando a cena encosta no fim da tela.
  function cabe() {
    const medida = empilhado.matches && painel ? painel.offsetHeight : heroEl.offsetHeight;
    return medida <= innerHeight + 2 && innerHeight >= 510;
  }
  // A mesma condição de permiteVideo() (cena-video.js): com Save-Data ou 2G não há vídeo, então não há pin.
  const redePermite = () => !modulo || modulo.permiteVideo();
  const podeVideo = () => cenaTemVideo && !movimento.matches && !falhaVideo && Boolean(gsap && ScrollTrigger) && redePermite() && cabe();
  // Posição da rolagem em que o pin começa (medida sem o pin).
  function inicioPin() {
    const r = heroEl.getBoundingClientRect();
    return scrollY + (empilhado.matches ? r.bottom - innerHeight : r.top);
  }
  function aoVoltar() {
    if (scrollY > inicioPin() + 2) return;
    removeEventListener('scroll', aoVoltar);
    esperaTopo = false;
    ajustarPin();
    atualizar(tween ? tween.progress() : 0);
  }
  function ajustarPin() {
    const podeFixar = videoPronto && podeVideo();
    if (podeFixar && !tween) {
      if (scrollY > inicioPin() + 2) {
        // Vídeo pronto com a visitante já abaixo do início da cena: o espaço do pin empurraria a página.
        // O pin entra quando ela voltar ao começo da cena.
        if (!esperaTopo) { esperaTopo = true; addEventListener('scroll', aoVoltar, { passive: true }); }
      } else {
        const proxy = { p: 0 };
        tween = gsap.to(proxy, {
          p: 1, ease: 'none', onUpdate: () => atualizar(proxy.p),
          scrollTrigger: {
            trigger: heroEl, start: () => empilhado.matches ? 'bottom bottom' : 'top top',
            end: () => '+=' + Math.round(innerHeight * (empilhado.matches ? .8 : 1.3)),
            pin: true, pinSpacing: true, scrub: .6, anticipatePin: 1
          }
        });
      }
    } else if (!podeFixar && tween) {
      tween.scrollTrigger.kill(true);
      tween.kill();
      tween = null;
      atualizar(0);
    }
    if (!podeFixar && esperaTopo) { removeEventListener('scroll', aoVoltar); esperaTopo = false; }
    heroEl.classList.toggle('hero--fixa', Boolean(tween));
    return Boolean(tween);
  }
  async function configurar() {
    const atual = ++geracao;
    videoPronto = false;
    ajustarPin();
    cena?.dispose();
    cena = null;
    try {
      modulo ??= await import('/estetica/assets/cena-video.js');
      if (atual !== geracao) return;
      modoCena = podeVideo() ? 'video' : 'final';
      cena = modulo.createCena(canvas, {
        cena: cenaConfig, disponivel, estatico: modoCena !== 'video', quadroFinal: modoCena === 'final',
        agendarMidia,
        onVideo: ok => {
          if (atual !== geracao) return;
          if (!ok) { falhaVideo = true; configurar(); return; }
          videoPronto = true;
          ajustarPin();
          atualizar(tween ? tween.progress() : 0);
        },
        onFinal: src => final?.style.setProperty('--quadro-final', src ? 'url(' + JSON.stringify(src) + ')' : 'none')
      });
      atualizar(0);
      sincronizar();
    } catch {
      // A abertura também funciona sem o módulo de vídeo (fundo de travertino + texto).
    }
  }
  let frame = 0;
  function redimensionar() {
    if (frame) return;
    frame = requestAnimationFrame(() => {
      frame = 0;
      if (!modoCena) return;
      if ((podeVideo() ? 'video' : 'final') !== modoCena) configurar();
      else { ajustarPin(); cena?.resize(); }
    });
  }
  configurar();
  document.fonts?.ready.then(redimensionar);
  document.fonts?.addEventListener('loadingdone', redimensionar);
  addEventListener('resize', redimensionar, { passive: true });
  if (!paginaCarregada) addEventListener('load', () => {
    paginaCarregada = true;
    agendarMidia();
  }, { once: true });
  movimento.addEventListener('change', configurar);
  document.addEventListener('visibilitychange', sincronizar);
  if (observaHero) {
    new IntersectionObserver(([entry]) => {
      pertoDoHero = entry.isIntersecting;
      sincronizar();
    }, { rootMargin: '180px 0px' }).observe(heroEl);
  }
  addEventListener('pagehide', e => { if (!e.persisted) cena?.dispose(); });
}

/* ---------- pendências: marcações [TROCAR], contador e noindex automático ---------- */
let contador, fotosPendentes = 0, total = 0;
function atualizarPendencias() {
  fotosPendentes = document.querySelectorAll('img[data-pendente]').length;
  if ((total || fotosPendentes || numeroPendente || pendentes.size) && !$('meta[name="robots"][data-template]')) {
    document.head.append(h('meta', { name: 'robots', content: 'noindex, nofollow', 'data-template': true }));
  }
  if (contador) contador.textContent = 'Prévia: ' + total + ' [TROCAR], ' + fotosPendentes + ' fotos' + (numeroPendente ? ', WhatsApp pendente' : '');
}

function pendencias() {
  const visiveis = /\[TROCAR\]/;
  const w = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT, {
    acceptNode: n => !n.parentElement?.closest('script, style, noscript, option') && visiveis.test(n.nodeValue)
      ? NodeFilter.FILTER_ACCEPT : NodeFilter.FILTER_SKIP
  });
  const nos = [];
  while (w.nextNode()) nos.push(w.currentNode);
  nos.forEach(n => {
    const partes = n.nodeValue.split(MARCA);
    total += partes.length - 1;
    if (!previa) n.nodeValue = partes.join('').replace(/^\s+/, '');
    else {
      const f = document.createDocumentFragment();
      partes.forEach((p, i) => {
        if (i) f.append(h('mark', { class: 'pend' }, 'Trocar'));
        if (p) f.append(i ? p.replace(/^ /, '') : p);
      });
      n.replaceWith(f);
    }
  });
  // Opções do formulário não aceitam marcação: só limpa o texto.
  document.querySelectorAll('option, optgroup').forEach(o => {
    if (o.label && visiveis.test(o.label)) o.label = limpo(o.label);
    if (visiveis.test(o.textContent)) o.textContent = limpo(o.textContent);
  });
  const metadados = [...document.head.querySelectorAll('meta[content], link[rel="canonical"]')]
    .map(el => el.getAttribute('content') || el.getAttribute('href'));
  const dados = [C.whatsapp.mensagem, on('linksTratamento') && on('tratamentos') ? C.whatsapp.mensagemTratamento : '', ...metadados];
  dados.filter(x => visiveis.test(x || '')).forEach(x => pendentes.add(x));
  if (modoLimpo) {
    document.title = limpo(document.title);
    document.head.querySelectorAll('meta[content]').forEach(m => { if (visiveis.test(m.content)) m.content = limpo(m.content); });
  }
  if (previa) {
    let k = -1;
    contador = h('span');
    const bt = h('button', { type: 'button', class: 'previa' },
      h('span', { class: 'previa-ponto', 'aria-hidden': 'true' }), contador,
      h('span', { class: 'vh' }, '. Ir para a próxima pendência'));
    bt.addEventListener('click', () => {
      const marcas = Array.from(document.querySelectorAll('mark.pend, img[data-pendente]')).filter(x => !x.closest('.nav') && getComputedStyle(x).visibility !== 'hidden');
      if (!marcas.length) return;
      k = (k + 1) % marcas.length;
      const alvo = marcas[k], detalhes = alvo.closest('details');
      if (detalhes) detalhes.open = true;
      alvo.scrollIntoView({ block: 'center', behavior: movimento.matches ? 'instant' : 'smooth' });
      alvo.classList.add('pend-foco');
      setTimeout(() => alvo.classList.remove('pend-foco'), 1600);
    });
    document.body.append(bt);
  }
  atualizarPendencias();
}

/* ---------- comportamentos de rolagem (cabeçalho, botão flutuante) ---------- */
function comportamentos() {
  const topo = $('#topo'), heroEl = $('#hero'), flutuanteEl = $('#flutuante');
  const comFlutuante = on('botaoFlutuante');
  const fimVisivel = new Set();
  let frame = 0;
  function atualizar() {
    frame = 0;
    const passou = heroEl.getBoundingClientRect().bottom <= topo.offsetHeight + 1;
    topo.toggleAttribute('data-solido', passou);
    // Com as marcações à mostra, o selo de pendências sai da frente da abertura enquanto o hero está na tela (celular).
    $('.previa')?.toggleAttribute('data-hero', !passou);
    // Botão flutuante: some no hero e quando o CTA final ou o rodapé já estão na tela.
    if (comFlutuante) flutuanteEl.toggleAttribute('data-oculto', !passou || fimVisivel.size > 0);
  }
  const agendar = () => { if (!frame) frame = requestAnimationFrame(atualizar); };
  if (comFlutuante && 'IntersectionObserver' in window) {
    const io = new IntersectionObserver(entries => {
      entries.forEach(e => (e.isIntersecting ? fimVisivel.add(e.target) : fimVisivel.delete(e.target)));
      agendar();
    });
    [$('#agendar'), $('#rodape')].filter(Boolean).forEach(el => io.observe(el));
  }
  addEventListener('scroll', agendar, { passive: true });
  addEventListener('resize', agendar, { passive: true });
  addEventListener('pageshow', agendar);
  atualizar();
  // app.js e os scripts do GSAP são defer (nesta ordem): o app roda antes do GSAP, e no DOMContentLoaded
  // os três já rodaram. Por isso a cena espera o evento (readyState já é "interactive" enquanto os defer rodam).
  if (document.readyState === 'complete') iniciarCena();
  else document.addEventListener('DOMContentLoaded', iniciarCena, { once: true });
}

/* ---------- montagem ---------- */
function montar() {
  aplicarTema();
  seo();
  // A consulta rápida (formulário curto) entra dentro do fecho, em ctaFinal().
  add($('#conteudo'), [hero(), fatos(), tratamentos(), passosAvaliacao(), sobre(),
    profissionais(), galeria(), avaliacoes(), faq(), localizacao(), ctaFinal()]);
  const nav = [['tratamentos', 'tratamentos'], ['avaliacao', 'avaliacao'], ['profissionais', 'profissionais'], ['perguntas', 'faq']]
    .filter(([id]) => $('#' + id)).map(([id, k]) => ({ id, label: C.textos.nav[k] }));
  cabecalho(nav);
  barraDemo();
  rodape();
  flutuante();
  if (lbItens.length) iniciarLb();
  refreshWa();
  jsonld();
  pendencias();
  comportamentos();
  if (numeroPendente) console.info('[template] Configure CONFIG.whatsapp.numero com o número do estúdio.');
}

montar();
})();
