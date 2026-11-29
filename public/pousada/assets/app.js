import { renderSections } from './secoes.js';

const asset = path => '/pousada/assets/' + path;
const fluxo = CONFIG.midiaFlow;
const arquivosFlow = new Set(Array.isArray(fluxo.arquivos) ? fluxo.arquivos.map(asset) : []);

const caminhoFlow = src => src?.startsWith(asset('cena/')) || src?.startsWith(asset('fotos/'));
const constaNoFlow = src => Boolean(src && (!caminhoFlow(src) || fluxo.arquivos === true || arquivosFlow.has(src)));

function formatosImagem(src) {
  if (!caminhoFlow(src)) return src ? [src] : [];
  if (!/\.jpe?g$/i.test(src)) return constaNoFlow(src) ? [src] : [];
  const stem = src.replace(/\.jpe?g$/i, '');
  return [stem + '.avif', stem + '.webp', src].filter(constaNoFlow);
}

function midiaDisponivel(src, fallback = '') {
  return formatosImagem(src)[0] || fallback;
}

const demoFoto = (src, nome, alt, altFallback = alt) => ({
  foto: src, fallback: asset(nome + '.webp'), alt: '[TROCAR] ' + alt, altFallback: '[TROCAR] ' + altFallback
});
const F = fluxo.fotos;
const DEMO = {
  negocio: {
    nome: 'Serra & Sossego', assinatura: 'Pousada boutique', cidade: 'Monte Verde',
    uf: 'MG', bairro: 'Serra da Mantiqueira', rua: '[TROCAR] Estrada da Serrinha', cep: ''
  },
  contato: { telefone: '[TROCAR] (35) 00000-0000', email: '[TROCAR] reservas@serraesossego.example' },
  horarios: { checkin: '14h', checkout: '11h', atendimento: 'Todos os dias, das 8h às 20h' },
  textos: {
    heroTitulo: 'Pousada boutique\nem Monte Verde',
    heroSubtitulo: 'A 1.550 metros de altitude, com quartos e varandas voltados para a Mantiqueira.',
    heroNota: '', botaoPrincipal: 'Consultar datas', botaoCurto: 'Consultar datas',
    botaoDatas: 'Consultar datas', botaoQuarto: 'Consultar este quarto', verQuartos: 'Ver quartos',
    nav: { quartos: 'Quartos', sobre: 'A pousada', galeria: 'Galeria', comoChegar: 'Como chegar', faq: 'Dúvidas' },
    consultaTitulo: 'Sua estadia', consultaNota: '',
    quartosTitulo: 'Quartos', quartosIntro: 'Duas suítes para casais e um loft para até três hóspedes.',
    quartosNota: '',
    comodidadesTitulo: 'Comodidades', comodidadesIntro: '',
    galeriaTitulo: 'Galeria', galeriaIntro: '',
    comoFuncionaTitulo: 'Como reservar', comoFuncionaIntro: '',
    comoChegarTitulo: 'Como chegar',
    faqTitulo: 'Dúvidas', faqIntro: 'Horários, acomodações e o que está incluído na estadia.', faqBotao: '',
    ctaFinalTitulo: 'Dias na Mantiqueira',
    ctaFinalTexto: 'Escolha quando vir a Monte Verde.'
  },
  hero: {
    foto: asset('pousada-piscina.webp'), fotoMobile: asset('pousada-piscina-mobile.webp'),
    alt: '[TROCAR] Pousada de pedra e madeira junto à piscina, com vista para a serra'
  },
  quartos: [
    {
      ...demoFoto(F.horizonte, 'suite-horizonte', 'Cama com manta verde diante da varanda, com araucárias e neblina ao fundo',
        'Suíte com cama king, cabeceira de madeira e varanda voltada para o vale'),
      nome: 'Suíte Horizonte', capacidade: 'Até 2 hóspedes',
      descricao: 'Da cama, vê-se o vale. Da varanda privativa, o sol aparece por trás da serra.',
      comodidades: ['Cama king', 'Varanda privativa', 'Vista do vale']
    },
    {
      ...demoFoto(F.jardim, 'suite-jardim', 'Suíte com lareira de pedra e janelas verdes voltadas para as hortênsias do jardim',
        'Suíte com cabeceira de palhinha e janela para a vegetação'),
      nome: 'Suíte Jardim', capacidade: 'Até 2 hóspedes',
      descricao: 'Suíte com cama king e janela voltada para o jardim, no térreo da pousada.',
      comodidades: ['Cama king', 'Vista do jardim', 'Wi-Fi']
    },
    {
      ...demoFoto(F.loft, 'loft', 'Mezanino com cama sob vigas de madeira e sala com lareira diante da serra',
        'Loft com teto de madeira, cama de casal e cama de solteiro'),
      nome: 'Loft da Serra', capacidade: 'Até 3 hóspedes',
      descricao: 'Duas camas sob o teto de madeira aparente, com espaço para viajar em família.',
      comodidades: ['Cama queen', 'Cama de solteiro', 'Wi-Fi']
    }
  ],
  sobre: {
    titulo: 'A pousada',
    paragrafos: [
      'A casa fica entre araucárias e um jardim que desce em direção ao vale. O café da manhã é servido na varanda, com pão de queijo e café coado.',
      'Os quartos têm madeira aparente, luz da serra e janelas voltadas para o jardim ou para a Mantiqueira.'
    ],
    assinatura: '',
    foto: asset('varanda.webp'), alt: '[TROCAR] Varanda de madeira com sofás e vista para a Mantiqueira',
    detalhe: demoFoto(F.cafe, 'cafe', 'Mesa de café da manhã com pão de queijo, frutas e café coado na varanda')
  },
  comodidades: [
    { icone: 'cafe', nome: 'Café da manhã', detalhe: 'Pão de queijo, frutas e café coado' },
    { icone: 'pool', nome: 'Piscina ao ar livre', detalhe: 'À beira do jardim, com vista para o vale' },
    { icone: 'leaf', nome: 'Jardim e varanda', detalhe: 'Espaços para ler e descansar ao ar livre' },
    { icone: 'wifi', nome: 'Wi-Fi', detalhe: 'Nos quartos e áreas comuns' },
    { icone: 'car', nome: 'Estacionamento', detalhe: 'Vagas na propriedade' },
    { icone: 'bed', nome: 'Camas king e queen', detalhe: 'Conforme a acomodação escolhida' }
  ],
  galeria: [
    { src: F.piscina, fallback: asset('piscina.webp'), w: 1376, h: 768,
      alt: '[TROCAR] Deque da piscina com espreguiçadeiras e vista do vale ao amanhecer',
      altFallback: '[TROCAR] Piscina ao ar livre com espreguiçadeiras de madeira' },
    { src: F.lareira, fallback: asset('jardim.webp'), w: 1200, h: 896,
      alt: '[TROCAR] Sala com lareira de pedra acesa, sofás e estante de livros',
      altFallback: '[TROCAR] Caminho de pedra entre flores e plantas do jardim' },
    { src: F.cafe, fallback: asset('cafe.webp'), w: 1200, h: 896,
      alt: '[TROCAR] Pão de queijo, frutas e café coado sobre uma mesa na varanda' },
    { src: F.vale, fallback: asset('vale-mantiqueira-mobile.webp'), w: 1200, h: 896,
      alt: '[TROCAR] Araucárias acima do vale coberto de neblina, com montanhas ao fundo',
      altFallback: '[TROCAR] Araucária e varanda abertas para o vale da Mantiqueira' },
    { src: asset('crepusculo.webp'), w: 1300, h: 867,
      alt: '[TROCAR] Montanhas da Mantiqueira ao anoitecer, com uma araucária em primeiro plano' }
  ],
  porQueDireto: {
    titulo: 'Reserva direta', intro: '',
    pontos: [
      { titulo: 'Condições por escrito', texto: 'A confirmação reúne o valor total da estadia, o café da manhã e as regras de cancelamento.' },
      { titulo: 'Horário de chegada', texto: 'Se você chegar depois das 20h, combine a entrada com a equipe antes da viagem.' },
      { titulo: 'Alterações na reserva', texto: 'Para pedir uma mudança de datas, responda na mesma conversa do WhatsApp.' }
    ]
  },
  comoFunciona: { passos: [
    { titulo: 'Escolha o quarto', texto: 'Compare as suítes e o loft conforme o tamanho do grupo.' },
    { titulo: 'Informe suas datas', texto: 'Selecione a entrada, a saída e o número de hóspedes.' },
    { titulo: 'Confirme a estadia', texto: 'Envie a consulta pelo WhatsApp e aguarde a confirmação da pousada.' }
  ] },
  avaliacoes: [],
  comoChegar: {
    ...demoFoto(F.vale, 'vale-mantiqueira-mobile', 'Araucárias e montanhas sobre o vale da Mantiqueira ao amanhecer',
      'Araucária e varanda abertas para o vale da Mantiqueira'),
    rotas: [
      { titulo: 'De São Paulo', texto: 'Cerca de 2h30 a 3h de carro. Siga pela Fernão Dias (BR-381) até Camanducaia e suba a serra até Monte Verde.' },
      { titulo: 'Do Rio de Janeiro', texto: 'Cerca de 7h a 8h de carro. Em Jacareí, saia da Dutra para a D. Pedro I e siga pela Fernão Dias a partir de Atibaia.' },
      { titulo: 'De Belo Horizonte', texto: 'Cerca de 6h30 a 7h30 de carro. Siga pela Fernão Dias rumo a São Paulo e entre em Camanducaia para o trecho de serra.' }
    ]
  },
  atracoes: [
    { nome: 'Pedra Redonda', distancia: 'Cerca de 1 km de trilha', texto: 'Um mirante na subida abre a vista para a serra. Reserve o acesso antes do passeio.' },
    { nome: 'Chapéu do Bispo', texto: 'Trilha até um dos cumes da Mantiqueira com acompanhamento de guia credenciado.' },
    { nome: 'Avenida Monte Verde', texto: 'Restaurantes, cafés e chocolaterias no centro do distrito.' }
  ],
  faq: [
    { p: 'Quais são os horários de entrada e saída?', r: 'A entrada começa às {checkin} e a saída deve ser feita até as {checkout}.' },
    { p: 'O café da manhã está incluído?', r: 'O café da manhã está incluído em todas as acomodações e é servido na varanda.' },
    { p: 'Qual quarto acomoda três pessoas?', r: 'O Loft da Serra recebe até três hóspedes, com uma cama queen e uma de solteiro.' },
    { p: 'A pousada tem estacionamento?', r: 'Há vagas para hóspedes na propriedade.' },
    { p: 'Posso levar meu pet?', r: 'A Suíte Jardim recebe cães de pequeno porte mediante consulta. Informe que vai viajar com seu cão ao pedir disponibilidade.' },
    { p: 'Crianças podem se hospedar?', r: 'Sim. O Loft da Serra acomoda até três pessoas, contando as crianças. Informe a idade delas na conversa de reserva.' },
    { p: 'Como posso cancelar ou remarcar?', r: 'O prazo e as condições aparecem na confirmação da reserva. Para pedir uma alteração, responda à mesma conversa de confirmação.' }
  ],
  rodape: { frase: 'Na Serra da Mantiqueira, em Monte Verde.', razaoSocial: '', cnpj: '', cadastur: '', credito: 'Site por JL Devs', creditoUrl: 'https://jldevs.online/' },
  finalFoto: { foto: asset('pousada-piscina.webp'),
    alt: '[TROCAR] Pousada de madeira e pedra ao lado da piscina, sob a luz do fim de tarde' }
};

const $ = (s, r = document) => r.querySelector(s);
const MARCA = /\[TROCAR\]/g;
const limpo = s => String(s == null ? '' : s).replace(MARCA, '').replace(/\s+/g, ' ').trim();
const movimento = matchMedia('(prefers-reduced-motion: reduce)');
const params = new URLSearchParams(location.search);
const modoLimpo = params.has('limpo');
const demo = CONFIG.modoDemo && !params.has('editar') && !modoLimpo && CONFIG.negocio.nome.includes('[TROCAR]');
const C = demo ? {
  ...CONFIG, ...DEMO,
  negocio: { ...CONFIG.negocio, ...DEMO.negocio },
  textos: { ...CONFIG.textos, ...DEMO.textos },
  hero: { ...DEMO.hero, ...CONFIG.hero, foto: CONFIG.hero.foto || DEMO.hero.foto,
    fotoMobile: CONFIG.hero.fotoMobile || (CONFIG.hero.foto ? '' : DEMO.hero.fotoMobile),
    alt: CONFIG.hero.foto ? CONFIG.hero.alt : DEMO.hero.alt,
    cena: CONFIG.hero.cena || fluxo.cena }
} : CONFIG;
const previa = !demo && C.modoPrevia && !modoLimpo;
const estado = { ci: '', co: '', hosp: '', quarto: '' };
let mostrarQuartoEscolhido = () => {};
const waLinks = [];
const lbItens = [];

/* ---------- ícones (traço único, 1.6) ---------- */
const ICONS = {
  mountain: '<path d="M3 19.5v-7a9 9 0 1 1 18 0v7M3 16.2c2.6 0 4.4-3.8 7.1-3.8 3 0 3.7 2.7 6.2 2.7 2 0 2.5-1.7 4.7-1.7M3 19.5c3.4 0 5.1-2 7.2-2 2.7 0 3.6 2 6.2 2H21"/><path d="M15.8 8.5h.01"/>',
  menu: '<path d="M4 7h16M4 12h16M4 17h16"/>',
  calendar: '<rect x="3.5" y="5.5" width="17" height="15" rx="2"/><path d="M7.5 3v4.5M16.5 3v4.5M3.5 10h17"/>',
  expand: '<path d="M15 4h5v5m0-5-6 6M9 20H4v-5m0 5 6-6"/>',
  pictures: '<rect x="4" y="5" width="16" height="14" rx="2"/><path d="m4 16 5-5 3.5 3.5 2.2-2.2L20 17"/><circle cx="15.7" cy="9.4" r="1.2"/>',
  pin: '<path d="M12 21s-6.5-5.6-6.5-11a6.5 6.5 0 1 1 13 0c0 5.4-6.5 11-6.5 11z"/><circle cx="12" cy="10" r="2.3"/>',
  clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
  users: '<circle cx="9" cy="8.5" r="3.2"/><path d="M3 20c.4-3.4 3-5.4 6-5.4s5.6 2 6 5.4"/><path d="M16 5.6a3.2 3.2 0 0 1 0 5.8M18.2 14.8c1.7.7 2.6 2.4 2.8 5"/>',
  check: '<path d="M5 12.5l4.2 4.2L19 7"/>',
  arrow: '<path d="M5 12h14M13 6l6 6-6 6"/>',
  close: '<path d="M6 6l12 12M18 6L6 18"/>',
  prev: '<path d="M15 5l-7 7 7 7"/>',
  next: '<path d="M9 5l7 7-7 7"/>',
  instagram: '<rect x="3.5" y="3.5" width="17" height="17" rx="5"/><circle cx="12" cy="12" r="4"/><circle cx="17.2" cy="6.8" r=".7" fill="currentColor"/>',
  mail: '<rect x="3" y="5" width="18" height="14" rx="2.5"/><path d="M4 7.5l8 6 8-6"/>',
  phone: '<path d="M5 4h3.5l1.5 4-2 1.3a11 11 0 0 0 5.7 5.7L15 13l4 1.5V18a2 2 0 0 1-2 2A13 13 0 0 1 3 6a2 2 0 0 1 2-2z"/>',
  key: '<circle cx="8" cy="15" r="3.5"/><path d="M10.5 12.5L20 3M16.5 6.5l3 3M14 9l2 2"/>',
  bed: '<path d="M3 18V6M3 14h18v4M21 14v-2.5A2.5 2.5 0 0 0 18.5 9H11v5"/><circle cx="7" cy="11" r="1.7"/>',
  cafe: '<path d="M5 9h11v5a4 4 0 0 1-4 4H9a4 4 0 0 1-4-4V9z"/><path d="M16 10h1.5a2.5 2.5 0 0 1 0 5H16"/><path d="M8 3.5c0 1.2 1 1.5 1 2.7M12 3.5c0 1.2 1 1.5 1 2.7"/>',
  wifi: '<path d="M3 9.5a14 14 0 0 1 18 0M6 13a9.5 9.5 0 0 1 12 0M9 16.4a5 5 0 0 1 6 0"/><circle cx="12" cy="19.5" r=".8" fill="currentColor"/>',
  car: '<path d="M4 15.5V12l1.8-4.6A2 2 0 0 1 7.7 6h8.6a2 2 0 0 1 1.9 1.4L20 12v3.5"/><path d="M3 15.5h18V18a1 1 0 0 1-1 1h-2a1 1 0 0 1-1-1v-1H7v1a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1v-2.5z"/><path d="M4.5 12h15"/>',
  paw: '<circle cx="7" cy="10" r="1.7"/><circle cx="11" cy="6.8" r="1.7"/><circle cx="15.5" cy="7.5" r="1.7"/><circle cx="18.2" cy="11.4" r="1.7"/><path d="M12.4 12c-2.6 0-5 3.6-4.3 5.6.6 1.6 2.4 1.4 4.3 1.4s3.7.2 4.3-1.4c.7-2-1.7-5.6-4.3-5.6z"/>',
  pool: '<path d="M8 13V5.5a2 2 0 0 1 3.7-1M15 13V5.5"/><path d="M8 8.5h7"/><path d="M3 16.5c1.5 1.2 3 1.2 4.5 0s3-1.2 4.5 0 3 1.2 4.5 0 3-1.2 4.5 0"/><path d="M3 20.5c1.5 1.2 3 1.2 4.5 0s3-1.2 4.5 0 3 1.2 4.5 0 3-1.2 4.5 0"/>',
  snow: '<path d="M12 3v18M4.2 7.5l15.6 9M19.8 7.5l-15.6 9"/><path d="M9.5 4.8L12 6.5l2.5-1.7M9.5 19.2L12 17.5l2.5 1.7"/>',
  tv: '<rect x="3" y="5" width="18" height="12" rx="2"/><path d="M8 21h8M12 17v4"/>',
  utensils: '<path d="M7 3v8M4.5 3v5a2.5 2.5 0 0 0 5 0V3M7 11v10"/><path d="M17 21V3c-2.2 1.2-3 4-3 7 0 1.6.8 2.5 3 2.5"/>',
  umbrella: '<path d="M3 12a9 9 0 0 1 18 0H3z"/><path d="M12 12v7a2 2 0 0 0 4 0"/>',
  flame: '<path d="M12 21a6 6 0 0 0 6-6c0-3.2-2.4-4.8-3.2-7.5-1.8 1.2-2.3 2.8-2.3 4C10.5 9.5 11 6 9.5 3 7 6 6 9 6 15a6 6 0 0 0 6 6z"/>',
  crianca: '<circle cx="12" cy="9" r="5"/><path d="M10 9.3h.01M14 9.3h.01M10.3 11.5c1 .8 2.4.8 3.4 0"/><path d="M7 20.5c.5-2.4 2.4-3.8 5-3.8s4.5 1.4 5 3.8"/>',
  leaf: '<path d="M5 19c0-8 5-13 14-14 0 9-5 14-13 14"/><path d="M5 19c3-4 6-7 9-9"/>'
};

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
  html: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round">${ICONS[n] || ICONS.check}</svg>` });
/* ---------- textos ---------- */
function vals() {
  const n = C.negocio, hr = C.horarios;
  return { nome: limpo(n.nome), cidade: limpo(n.cidade), bairro: limpo(n.bairro), uf: limpo(n.uf), checkin: limpo(hr.checkin), checkout: limpo(hr.checkout) };
}
function fill(str, extra) {
  const v = Object.assign(vals(), extra || {});
  return String(str == null ? '' : str).replace(/\{(\w+)\}/g, (m, k) => (k in v ? limpo(v[k]) : m));
}
function rich(s) {
  return String(s).replace(/\*([^*]+)\*/g, '$1');
}

/* ---------- módulos (flags dos planos) ---------- */
function on(mod) {
  const v = C.planos.modulos[mod];
  if (v === true || v === false) return v;
  const p = C.planos.presets[C.planos.ativo] || {};
  return !!p[mod];
}

/* ---------- cores: tema, contraste ---------- */
const HEX = /^#([0-9a-f]{3}|[0-9a-f]{6})$/i;
const rgb = x => { let s = x.replace('#', ''); if (s.length === 3) s = [...s].map(c => c + c).join(''); const n = parseInt(s, 16); return [n >> 16 & 255, n >> 8 & 255, n & 255]; };
const lum = a => { const f = v => { v /= 255; return v <= .03928 ? v / 12.92 : Math.pow((v + .055) / 1.055, 2.4); }; return .2126 * f(a[0]) + .7152 * f(a[1]) + .0722 * f(a[2]); };
const ratio = (a, b) => { const x = lum(rgb(a)), y = lum(rgb(b)); return (Math.max(x, y) + .05) / (Math.min(x, y) + .05); };
const toHex = a => '#' + a.map(v => Math.round(v).toString(16).padStart(2, '0')).join('');
const mix = (a, b, t) => { const A = rgb(a), B = rgb(b); return toHex(A.map((v, i) => v * (1 - t) + B[i] * t)); };
const cor = { primaria: '#1C2A24', secundaria: '#8E5F3C', fundo: '#EEF1EE', texto: '#1C2A24' };
Object.keys(cor).forEach(k => { if (HEX.test(C.cores[k] || '')) cor[k] = C.cores[k]; else console.error('[template] cor inválida em CONFIG.cores.' + k + ' — use HEX, ex. #0F4C5C'); });
function textoSobre(bg) {
  const preferida = ratio(bg, cor.fundo) >= ratio(bg, cor.texto) ? cor.fundo : cor.texto;
  if (ratio(bg, preferida) >= 4.5) return preferida;
  return ratio(bg, '#FFFFFF') >= ratio(bg, '#000000') ? '#FFFFFF' : '#000000';
}

function aplicarTema() {
  const r = document.documentElement.style;
  r.setProperty('--primaria', cor.primaria); r.setProperty('--secundaria', cor.secundaria);
  r.setProperty('--fundo', cor.fundo); r.setProperty('--texto', cor.texto);
  const ctaTxt = textoSobre(cor.secundaria), primTxt = textoSobre(cor.primaria);
  r.setProperty('--cta-texto', ctaTxt); r.setProperty('--primaria-texto', primTxt);
  const escura = mix(cor.primaria, '#000000', .28);
  const avisos = [];
  if (ratio(cor.texto, cor.fundo) < 4.5) avisos.push('texto x fundo');
  if (ratio(cor.secundaria, ctaTxt) < 4.5) avisos.push('botão principal (secundária)');
  if (ratio(cor.primaria, primTxt) < 4.5) avisos.push('botões e seções na cor primária');
  if (ratio(escura, cor.fundo) < 4.5) avisos.push('primária escura x fundo (texto do hero e seções escuras) — escureça a primária');
  if (avisos.length) console.warn('[template] Contraste abaixo de 4,5:1 em: ' + avisos.join('; '));
  const tc = $('meta[name="theme-color"]'); if (tc) tc.content = escura;
  if (demo) return;
  const ini = (limpo(C.negocio.nome).match(/[\p{L}\p{N}]/u)?.[0] || 'P').toUpperCase();
  const fav = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><rect width="64" height="64" rx="14" fill="${cor.primaria}"/><text x="32" y="44" font-family="Georgia,serif" font-size="36" text-anchor="middle" fill="${primTxt}">${ini}</text></svg>`;
  const link = $('link[rel="icon"]'); if (link) link.href = 'data:image/svg+xml,' + encodeURIComponent(fav);
}

/* ---------- fotos e placeholders ---------- */
const TONS = [.5, .32, .66, .22, .42, .6, .28, .54];
function placeholder(w, hgt, rotulo, i, hero) {
  const bg = hero ? mix(cor.primaria, cor.fundo, .3) : mix(cor.primaria, cor.fundo, TONS[(i || 0) % TONS.length]);
  const tx = hero ? cor.fundo : textoSobre(bg);
  if (hero) {
    // No hero o rótulo fica no alto e centralizado: não briga com o título e sobrevive ao corte no celular.
    const fs = Math.round(w / 80), y = Math.round(hgt * .11);
    const svgH = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${hgt}" width="${w}" height="${hgt}">
<defs><pattern id="p" width="26" height="26" patternUnits="userSpaceOnUse" patternTransform="rotate(32)"><line x1="0" y1="0" x2="0" y2="26" stroke="${tx}" stroke-opacity=".07" stroke-width="2"/></pattern></defs>
<rect width="${w}" height="${hgt}" fill="${bg}"/><rect width="${w}" height="${hgt}" fill="url(#p)"/>
<g fill="${tx}" font-family="system-ui,Segoe UI,Arial,sans-serif" text-anchor="middle">
<text x="${w / 2}" y="${y}" font-size="${fs}" font-weight="700" letter-spacing="${fs / 6}">FOTO PENDENTE</text>
<text x="${w / 2}" y="${y + fs * 1.5}" font-size="${fs}" fill-opacity=".9">${rotulo.replace(/[<&>]/g, '')}</text>
<text x="${w / 2}" y="${y + fs * 2.8}" font-size="${fs * .85}" fill-opacity=".75">${w} × ${hgt} px</text></g></svg>`;
    return 'data:image/svg+xml,' + encodeURIComponent(svgH);
  }
  const fs = Math.max(14, Math.round(w / 24)), y = Math.round(hgt * .5);
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${hgt}" width="${w}" height="${hgt}">
<defs><pattern id="p" width="26" height="26" patternUnits="userSpaceOnUse" patternTransform="rotate(32)"><line x1="0" y1="0" x2="0" y2="26" stroke="${tx}" stroke-opacity=".09" stroke-width="2"/></pattern></defs>
<rect width="${w}" height="${hgt}" fill="${bg}"/><rect width="${w}" height="${hgt}" fill="url(#p)"/>
<g fill="none" stroke="${tx}" stroke-opacity=".75" stroke-width="${Math.max(2, fs / 9)}" stroke-linecap="round" stroke-linejoin="round" transform="translate(${w / 2 - fs * 1.1} ${y - fs * 3.3}) scale(${fs / 12})">
<rect x="1" y="3" width="22" height="16" rx="3"/><circle cx="8" cy="9" r="2"/><path d="M2 17l6-5 5 4 4-3 5 4"/></g>
<g fill="${tx}" font-family="system-ui,Segoe UI,Arial,sans-serif" text-anchor="middle">
<text x="${w / 2}" y="${y}" font-size="${fs}" font-weight="700" letter-spacing="${fs / 8}">FOTO PENDENTE</text>
<text x="${w / 2}" y="${y + fs * 1.5}" font-size="${fs * .95}" fill-opacity=".92">${rotulo.replace(/[<&>]/g, '')}</text>
<text x="${w / 2}" y="${y + fs * 2.9}" font-size="${fs * .8}" fill-opacity=".75">${w} × ${hgt} px</text></g></svg>`;
  return 'data:image/svg+xml,' + encodeURIComponent(svg);
}
function foto(src, o) {
  const w = o.w || 1200, hgt = o.h || 800;
  const img = h('img', { width: w, height: hgt, decoding: 'async',
    loading: o.eager ? 'eager' : 'lazy', fetchpriority: o.eager ? 'high' : null });
  const formatos = formatosImagem(src);
  const padrao = o.picture ? formatos.slice(-1) : formatos;
  const arquivos = [...new Set([...padrao, ...formatosImagem(o.fallback)])];
  let altPadrao;

  function fonteAtual() {
    if (!o.picture || !img.currentSrc) return null;
    return [...o.picture.querySelectorAll('source')].find(fonte =>
      new URL(fonte.srcset, document.baseURI).href === img.currentSrc);
  }

  function substituirFoto() {
    const fonte = fonteAtual();
    if (fonte) fonte.remove();
    else usarProximo();
  }

  function usarProximo() {
    const arquivo = arquivos.shift();
    if (arquivo) {
      const alt = formatos.includes(arquivo) ? o.alt : o.altFallback ?? o.alt;
      altPadrao = img.alt = limpo(alt ?? o.rotulo);
      img.src = arquivo;
      return;
    }
    img.removeEventListener('error', substituirFoto);
    img.dataset.pendente = '1';
    if (o.onUnavailable) {
      o.onUnavailable(img);
    } else {
      altPadrao = img.alt = 'Foto pendente: ' + (o.rotulo || 'foto');
      img.src = placeholder(w, hgt, o.rotulo || 'Foto', o.i, o.hero);
    }
    atualizarPendencias();
  }

  if (o.picture) {
    o.picture.append(img);
    img.addEventListener('load', () => { img.alt = fonteAtual()?.dataset.alt ?? altPadrao; });
  }
  img.addEventListener('error', substituirFoto);
  usarProximo();
  return img;
}

/* ---------- WhatsApp ---------- */
const numero = String(C.whatsapp.numero || '').replace(/\D/g, '');
const numeroPendente = !numero || /^55\d{2}0{7,}$/.test(numero) || /^5500/.test(numero);
const br = iso => iso.split('-').reverse().join('/');
function datasFrase() {
  if (!on('consultaDatas')) return '';
  const p = [];
  if (estado.ci && estado.co) p.push('Datas: ' + br(estado.ci) + ' a ' + br(estado.co));
  else if (estado.ci) p.push('Check-in em ' + br(estado.ci));
  else if (estado.co) p.push('Check-out em ' + br(estado.co));
  if (estado.hosp) p.push(estado.hosp + (estado.hosp === '1' ? ' hóspede' : ' hóspedes'));
  return p.length ? ' ' + p.join('. ') + '.' : '';
}
function waMensagem(tpl, extra) {
  return limpo(fill(String(tpl).replaceAll('{datas}', '§DATAS§'), extra).replaceAll('§DATAS§', datasFrase()));
}
function waUrl(tpl, extra) {
  return 'https://wa.me/' + numero + '?text=' + encodeURIComponent(waMensagem(tpl, extra));
}
function waBtn(o) {
  const cls = o.cls || 'btn--cta';
  const linkClass = cls === 'link' || cls === 'link-seta' ? 'link' : 'btn ' + cls;
  const conteudo = [o.icone ? icon(o.icone) : null, h('span', null, o.texto)];
  if (numeroPendente) {
    return h('button', { class: linkClass, type: 'button', onclick: () => abrirConsulta(o.tpl, o.extra) }, conteudo);
  }
  const a = h('a', { class: linkClass, href: '#', target: '_blank', rel: 'noopener noreferrer' },
    conteudo, h('span', { class: 'vh' }, ' (abre o WhatsApp em outra aba)'));
  waLinks.push({ a, tpl: o.tpl || C.whatsapp.mensagem, extra: o.extra || {} });
  return a;
}
function waTexto(texto, cls) {
  if (numeroPendente) return h('button', { type: 'button', class: 'texto-botao', onclick: () => abrirConsulta() }, texto);
  const a = h('a', { href: '#', target: '_blank', rel: 'noopener noreferrer', class: cls || null }, texto);
  waLinks.push({ a, tpl: C.whatsapp.mensagem, extra: {} });
  return a;
}
function refreshWa() { waLinks.forEach(l => { l.a.href = waUrl(l.tpl, l.extra); }); }

function abrirConsulta(tpl = C.whatsapp.mensagem, extra = {}) {
  const dialog = $('#reserva-dialog');
  $('#reserva-dialog-nota').textContent = demo
    ? 'Prévia da mensagem do WhatsApp. Esta consulta é uma simulação.'
    : 'O contato de reservas ainda está sendo configurado. Confira a prévia da mensagem.';
  const resumo = $('#reserva-resumo');
  resumo.textContent = waMensagem(tpl, extra);
  resumo.hidden = !resumo.textContent;
  if (!dialog.open) dialog.showModal();
}

function reservar(texto, cls) {
  if (!on('consultaDatas')) return waBtn({ texto, cls });
  return h('a', { class: 'btn ' + cls, href: '#datas' }, texto);
}

function escolherQuarto(nome) {
  const entrada = $('#f-ci');
  if (!entrada) return;
  mostrarQuartoEscolhido(nome);
  entrada.focus({ preventScroll: true });
  $('#datas').scrollIntoView({ behavior: movimento.matches ? 'instant' : 'smooth' });
}

/* ---------- contato, endereço ---------- */
function telHref() {
  let d = String(C.contato.telefone || '').replace(/\D/g, '');
  if (!d || /0{8,}$/.test(d)) return '';
  if (d.length <= 11) d = '55' + d;
  return 'tel:+' + d;
}
function mapsUrl() {
  if (C.links.googleMaps) return C.links.googleMaps;
  const n = C.negocio;
  const q = n.coordenadas
    ? [n.coordenadas.lat, n.coordenadas.lng].join(',')
    : (demo ? [n.cidade, n.uf] : [n.rua, n.bairro, n.cidade, n.uf]).map(limpo).filter(Boolean).join(', ');
  return 'https://www.google.com/maps/search/?api=1&query=' + encodeURIComponent(q);
}

/* ---------- peças de seção ---------- */
function secHead(id, titulo, intro) {
  return h('div', { class: 'sec-head' + (intro ? ' sec-head--split' : '') },
    h('h2', { id: id + '-t' }, rich(fill(titulo))),
    intro ? h('p', { class: 'lead' }, fill(intro)) : null);
}
function sec(id, cls, head, body, tom) {
  const s = h('section', { id, class: 'sec ' + (cls || ''), 'aria-labelledby': id + '-t' }, h('div', { class: 'container' }, head, body));
  s.dataset.tom = tom || 'auto'; return s;
}

function marca() {
  const n = C.negocio;
  return h('a', { class: 'marca', href: '#hero' },
    n.logo ? h('img', { class: 'logo-pousada', src: n.logo, alt: '', width: 42, height: 42 }) : null,
    h('span', { class: 'marca-texto' }, h('strong', null, n.nome), n.assinatura ? h('small', null, n.assinatura) : null));
}

function cabecalho(navItens) {
  const topo = $('#topo');
  const nav = h('nav', { class: 'nav', id: 'menu-secoes', 'aria-label': 'Seções da página' },
    navItens.map(n => h('a', { href: '#' + n.id }, n.label)));
  const toggle = h('button', { type: 'button', class: 'nav-toggle', 'aria-controls': nav.id,
    'aria-expanded': 'false', 'aria-label': 'Abrir menu' }, icon('menu'));
  topo.append(h('div', { class: 'topo-nav' }, h('div', { class: 'container topo-in' },
    marca(), navItens.length ? nav : null, reservar(C.textos.botaoCurto, 'btn--linha btn--sm'),
    navItens.length ? toggle : null)));

  function alternar(aberto) {
    nav.toggleAttribute('data-open', aberto);
    toggle.setAttribute('aria-expanded', String(aberto));
    toggle.setAttribute('aria-label', aberto ? 'Fechar menu' : 'Abrir menu');
    toggle.replaceChildren(icon(aberto ? 'close' : 'menu'));
  }

  const dentro = alvo => alvo && (nav.contains(alvo) || toggle.contains(alvo));
  toggle.addEventListener('click', e => {
    const abrir = !nav.hasAttribute('data-open');
    alternar(abrir);
    if (abrir && e.detail === 0) $('a', nav)?.focus();
  });
  document.addEventListener('focusin', ({ target }) => {
    if (nav.hasAttribute('data-open') && !dentro(target)) alternar(false);
  });
  document.addEventListener('pointerdown', ({ target }) => {
    if (nav.hasAttribute('data-open') && !dentro(target)) alternar(false);
  });
  document.addEventListener('keydown', ({ key }) => {
    if (key === 'Escape' && nav.hasAttribute('data-open')) {
      alternar(false);
      toggle.focus();
    }
  });
  nav.addEventListener('click', ({ target }) => {
    const link = target.closest('a');
    if (!link || !nav.hasAttribute('data-open')) return;
    alternar(false);
    const secao = document.getElementById(link.hash.slice(1));
    if (secao) {
      secao.tabIndex = -1;
      secao.focus({ preventScroll: true });
    }
  });
  const heroEl = $('#hero');
  let quadroTopo = 0;
  const sincronizarTopo = () => {
    quadroTopo = 0;
    topo.toggleAttribute('data-solido', heroEl.getBoundingClientRect().bottom <= topo.offsetHeight + 1);
  };
  const agendarTopo = () => { if (!quadroTopo) quadroTopo = requestAnimationFrame(sincronizarTopo); };
  addEventListener('scroll', agendarTopo, { passive: true });
  const medirTopo = () => {
    document.documentElement.style.setProperty('--topo-altura', topo.offsetHeight + 'px');
    agendarTopo();
  };
  medirTopo();
  if ('ResizeObserver' in window) {
    const medidas = new ResizeObserver(medirTopo);
    medidas.observe(topo);
    medidas.observe(heroEl);
  } else addEventListener('resize', medirTopo, { passive: true });
}

const perfilRetrato = '(max-width: 699px) and (orientation: portrait)';
const economizarDados = () => navigator.connection?.saveData
  || ['slow-2g', '2g'].includes(navigator.connection?.effectiveType);

function quadro(cena, tipo, alternativo = false) {
  const chave = tipo + (alternativo ? 'Retrato' : '');
  return formatosImagem(cena?.[chave]).length ? cena[chave] : '';
}

function fontesPicture(src, media, alt) {
  return formatosImagem(src).map(url => h('source', {
    srcset: url, media, 'data-alt': alt == null ? null : limpo(alt),
    type: url.endsWith('.avif') ? 'image/avif' : url.endsWith('.webp') ? 'image/webp' : null
  }));
}

function imagemAdaptavel(src, opcoes, atributos, fontes) {
  const picture = h('picture', atributos, fontes, fontesPicture(src).slice(0, -1));
  foto(src, { ...opcoes, picture });
  return picture;
}

function imagemHero(cena, i) {
  const cfg = i === 0 ? C.hero.cena : null;
  const estatico = economizarDados();
  const tipo = estatico ? 'final' : 'poster';
  const altQuadro = (estatico ? cfg?.altFinal : cfg?.altPoster) ?? cena.alt;
  const paisagem = quadro(cfg, tipo);
  const retrato = quadro(cfg, tipo, true);
  return imagemAdaptavel(paisagem || cena.foto, {
    fallback: paisagem ? cena.foto : null, alt: paisagem ? altQuadro : cena.alt, altFallback: cena.alt,
    w: 1536, h: 1024, rotulo: cena.rotulo || 'Foto de abertura', eager: i === 0, hero: true
  }, { class: 'hero-media', hidden: i !== 0 }, [
    fontesPicture(quadro(cfg, 'final', true), perfilRetrato + ' and (prefers-reduced-motion: reduce)', cfg?.altFinalRetrato ?? cfg?.altFinal),
    fontesPicture(quadro(cfg, 'final'), '(prefers-reduced-motion: reduce)', cfg?.altFinal),
    fontesPicture(retrato || cena.fotoMobile, perfilRetrato, retrato ? (estatico ? cfg?.altFinalRetrato ?? altQuadro : altQuadro) : cena.alt)
  ]);
}

function hero() {
  const tx = C.textos;
  const cenas = [C.hero, ...(C.hero.vistas || []).filter(cena => cena?.foto && cena.rotulo)];
  const paineis = cenas.map(imagemHero);
  const palco = h('div', { class: 'hero-palco' }, paineis);
  const deck = h('div', { class: 'hero-deck' }, palco,
    h('div', { class: 'container hero-wrap' },
      h('div', { class: 'hero-content' },
        h('h1', { id: 'h1' }, rich(fill(tx.heroTitulo))),
        tx.heroSubtitulo ? h('p', { class: 'hero-lead' }, fill(tx.heroSubtitulo)) : null,
        h('div', { class: 'hero-acoes' },
          reservar(tx.botaoPrincipal, 'btn--cta'),
          on('quartos') && C.quartos.length ? h('a', { class: 'link', href: '#quartos' }, tx.verQuartos) : null),
        tx.heroNota ? h('p', { class: 'hero-nota' }, fill(tx.heroNota)) : null)));

  if (cenas.length > 1) {
    let ativa = 0;
    let ultimoPedido = 0;
    const feedback = h('p', { class: 'hero-feedback vh', role: 'status' });
    const botoes = cenas.map((cena, i) => h('button', {
      class: 'hero-view', type: 'button', 'aria-pressed': String(i === 0),
      onclick: async () => {
        const pedido = ++ultimoPedido;
        if (i === ativa) return;
        const img = $('img', paineis[i]);
        img.loading = 'eager';
        try {
          await img.decode();
          if (img.dataset.pendente) throw new Error('Foto indisponível');
        } catch {
          if (pedido === ultimoPedido) feedback.textContent = 'A foto não carregou.';
          return;
        }
        if (pedido !== ultimoPedido) return;
        paineis[ativa].hidden = true;
        botoes[ativa].setAttribute('aria-pressed', 'false');
        ativa = i;
        paineis[ativa].hidden = false;
        botoes[ativa].setAttribute('aria-pressed', 'true');
        palco.toggleAttribute('data-vista-alternativa', i !== 0);
        feedback.textContent = (cena.rotulo || 'A pousada') + ' em exibição.';
      }
    }, cena.rotulo || 'A pousada'));
    deck.append(h('div', { class: 'container hero-controls' },
      h('div', { class: 'hero-views', role: 'group', 'aria-label': 'Fotos da abertura' }, botoes), feedback));
  }
  return h('section', { class: 'hero', id: 'hero', 'aria-labelledby': 'h1' }, deck);
}

/* ---------- barra de datas ---------- */
function consulta() {
  if (!on('consultaDatas')) return null;
  const pad = n => String(n).padStart(2, '0');
  const iso = d => d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate());
  const hoje = iso(new Date());
  const ci = h('input', { type: 'date', id: 'f-ci', min: hoje, 'aria-describedby': 'aviso-datas' });
  const co = h('input', { type: 'date', id: 'f-co', min: hoje, 'aria-describedby': 'aviso-datas' });
  const hosp = h('select', { id: 'f-h' }, h('option', { value: '' }, 'Selecione'),
    Array.from({ length: 10 }, (_, i) => h('option', { value: String(i + 1) }, (i + 1) + (i ? ' hóspedes' : ' hóspede'))));
  const aviso = h('p', { class: 'aviso-datas', id: 'aviso-datas', 'aria-live': 'polite' });
  const nomeQuarto = h('strong');
  const duracao = h('p', { class: 'consulta-duracao', role: 'status' });
  const escolha = h('div', { class: 'consulta-escolha', hidden: true }, nomeQuarto,
    h('button', { type: 'button', 'aria-label': 'Remover acomodação', onclick: () => {
      mostrarQuartoEscolhido('');
      ci.focus({ preventScroll: true });
    } }, icon('close')));
  mostrarQuartoEscolhido = nome => {
    estado.quarto = nome;
    nomeQuarto.textContent = nome ? limpo(nome) : '';
    escolha.hidden = !nome;
  };
  const amanha = v => { const [y, m, d] = v.split('-').map(Number); return iso(new Date(y, m - 1, d + 1)); };
  const validar = () => {
    co.min = ci.value && ci.validity.valid ? amanha(ci.value) : hoje;
    const mensagem = co.value && ci.value && co.value <= ci.value ? 'A saída precisa ser depois da entrada.' : '';
    co.setCustomValidity(mensagem);
    aviso.textContent = mensagem;
    estado.ci = ci.validity.valid ? ci.value : '';
    estado.co = co.validity.valid ? co.value : '';
    estado.hosp = hosp.value;
    const noites = estado.ci && estado.co ? (Date.parse(estado.co) - Date.parse(estado.ci)) / 86400000 : 0;
    duracao.textContent = noites > 0 ? noites + (noites === 1 ? ' noite' : ' noites') : '';
    refreshWa();
  };
  const campo = (lbl, el, cls = '') => h('div', { class: 'campo ' + cls }, h('label', { for: el.id }, lbl), el);
  const tx = C.textos;
  const form = h('form', { oninput: validar },
    h('div', { class: 'consulta-titulo' }, h('h2', { id: 'datas-t' }, tx.consultaTitulo),
      tx.consultaNota ? h('p', null, tx.consultaNota) : null),
    h('div', { class: 'campos' }, campo('Entrada', ci), campo('Saída', co), campo('Hóspedes', hosp, 'campo--lg')),
    h('button', { class: 'btn btn--cta consulta-acao', type: 'submit' }, tx.botaoDatas), escolha, duracao, aviso);
  form.addEventListener('submit', e => {
    e.preventDefault();
    validar();
    if (!form.reportValidity()) return;
    const extra = estado.quarto ? { quarto: estado.quarto } : {};
    const tpl = estado.quarto ? C.whatsapp.mensagemQuarto : C.whatsapp.mensagem;
    if (numeroPendente) abrirConsulta(tpl, extra);
    else window.open(waUrl(tpl, extra), '_blank', 'noopener,noreferrer');
  });
  return h('section', { class: 'consulta', id: 'datas', 'aria-labelledby': 'datas-t' },
    h('div', { class: 'container' }, h('div', { class: 'consulta-card' }, form)));
}

/* ---------- SEO: head + JSON-LD ---------- */
function metaSet(sel, attr, val) { const m = $(sel); if (m && val) m.setAttribute(attr, val); }
function seo() {
  if (demo) return;
  const s = C.seo, titulo = fill(s.titulo), desc = fill(s.descricao);
  if (titulo) document.title = limpo(titulo);
  metaSet('meta[name="description"]', 'content', limpo(desc));
  metaSet('meta[property="og:title"]', 'content', limpo(titulo));
  metaSet('meta[property="og:description"]', 'content', limpo(desc));
  metaSet('meta[property="og:site_name"]', 'content', limpo(C.negocio.nome));
  if (s.urlSite) { metaSet('link[rel="canonical"]', 'href', s.urlSite); metaSet('meta[property="og:url"]', 'content', s.urlSite); }
  if (s.imagemOg) metaSet('meta[property="og:image"]', 'content', s.imagemOg);
}
function jsonld() {
  const n = C.negocio, hr = C.horarios, abs = u => /^https?:\/\//.test(u || '') ? u : undefined;
  if ($('meta[name="robots"][data-template]')) return;
  const o = {
    '@context': 'https://schema.org', '@type': n.tipoSchema || 'LodgingBusiness',
    name: n.nome, description: fill(C.seo.descricao), url: abs(C.seo.urlSite),
    image: abs(C.seo.imagemOg) || abs(C.hero.foto),
    telephone: numeroPendente ? undefined : '+' + numero,
    email: C.contato.email ? limpo(C.contato.email) : undefined,
    address: { '@type': 'PostalAddress', streetAddress: n.rua, addressLocality: n.cidade, addressRegion: n.uf, postalCode: n.cep, addressCountry: 'BR' },
    geo: n.coordenadas ? { '@type': 'GeoCoordinates', latitude: n.coordenadas.lat, longitude: n.coordenadas.lng } : undefined,
    hasMap: mapsUrl(),
    checkinTime: hr.checkinISO || undefined, checkoutTime: hr.checkoutISO || undefined,
    amenityFeature: on('comodidades') && C.comodidades.length ? C.comodidades.map(c => ({ '@type': 'LocationFeatureSpecification', name: c.nome, value: true })) : undefined,
    sameAs: [C.links.instagram, C.links.facebook].filter(Boolean),
    containsPlace: on('jsonLdQuartos') && C.quartos.length ? C.quartos.map(q => ({ '@type': 'Accommodation', name: q.nome, description: q.descricao || undefined,
      occupancy: q.capacidadeMax ? { '@type': 'QuantitativeValue', maxValue: q.capacidadeMax } : undefined,
      amenityFeature: (q.comodidades || []).map(c => ({ '@type': 'LocationFeatureSpecification', name: c, value: true })) })) : undefined
  };
  if (!o.sameAs.length) delete o.sameAs;
  const s = h('script', { type: 'application/ld+json' }); s.textContent = JSON.stringify(o); document.head.append(s);
}

/* ---------- comportamentos ---------- */
function comportamentos() {
  const dialog = $('#reserva-dialog');
  dialog.addEventListener('click', e => {
    if (e.target !== dialog) return;
    const area = dialog.getBoundingClientRect();
    if (e.clientX < area.left || e.clientX > area.right || e.clientY < area.top || e.clientY > area.bottom) dialog.close();
  });
}

function ctaFinal() {
  const cena = C.hero.cena;
  const quadroFinal = quadro(cena, 'final');
  const quadroRetrato = quadro(cena, 'final', true);
  const retrato = quadroRetrato || C.finalFoto?.fotoMobile;
  const final = quadroFinal || C.finalFoto?.foto || retrato;
  const altFallback = C.finalFoto?.alt ?? '';
  const altPaisagem = cena?.altFinal ?? altFallback;
  const altRetrato = cena?.altFinalRetrato ?? altPaisagem;
  const alt = quadroFinal ? altPaisagem : final === quadroRetrato ? altRetrato : altFallback;
  const bg = final
    ? h('div', { class: 'final-media' }, imagemAdaptavel(final,
      { alt, altFallback, fallback: C.finalFoto?.foto, w: 1920, h: 1080 }, null,
      fontesPicture(retrato, perfilRetrato, quadroRetrato ? altRetrato : altFallback)))
    : null;
  const tx = C.textos;
  return h('section', { id: 'reservar', class: 'final', 'aria-labelledby': 'reservar-t' },
    bg,
    h('div', { class: 'container final-in' },
      h('h2', { id: 'reservar-t' }, rich(fill(tx.ctaFinalTitulo))),
      tx.ctaFinalTexto ? h('p', null, fill(tx.ctaFinalTexto)) : null,
      reservar(tx.botaoPrincipal, 'btn--cta')));
}

function rodape(nav) {
  const f = C.rodape;
  const n = C.negocio;
  const tel = telHref();
  const legal = [f.razaoSocial, f.cnpj ? 'CNPJ ' + f.cnpj : '', f.cadastur ? 'Cadastur ' + f.cadastur : ''].filter(Boolean);
  const endereco = [n.rua, n.bairro, [n.cidade, n.uf].filter(Boolean).join(', '), n.cep].filter(Boolean);
  const externo = (href, texto) => h('a', { href, target: '_blank', rel: 'noopener noreferrer' }, texto,
    h('span', { class: 'vh' }, ' (abre em outra aba)'));
  $('#rodape').append(h('div', { class: 'container' },
    h('div', { class: 'rodape-grid' },
      h('div', null, marca(), f.frase ? h('p', null, f.frase) : null),
      h('div', null,
        h('h2', null, 'Reservas'),
        h('ul', null,
          h('li', null, waTexto(numeroPendente ? 'Consultar datas' : 'Conversar pelo WhatsApp')),
          C.contato.telefone ? h('li', null, tel ? h('a', { href: tel }, C.contato.telefone) : C.contato.telefone) : null,
          C.contato.email ? h('li', null, h('a', { href: 'mailto:' + limpo(C.contato.email) }, C.contato.email)) : null,
          C.horarios.atendimento ? h('li', null, C.horarios.atendimento) : null,
          on('instagram') && C.links.instagram ? h('li', null, externo(C.links.instagram, 'Instagram')) : null,
          C.links.facebook ? h('li', null, externo(C.links.facebook, 'Facebook')) : null)),
      h('div', null, h('h2', null, 'Endereço'),
        h('ul', null,
          endereco.map(linha => h('li', null, linha)),
          h('li', null, externo(mapsUrl(), 'Ver rota no Google Maps')))),
      nav.length ? h('div', null, h('h2', null, 'Navegação'),
        h('ul', null, nav.map(item => h('li', null, h('a', { href: '#' + item.id }, item.label))))) : null),
    h('div', { class: 'rodape-legal' },
      h('span', null, demo ? 'Pousada fictícia. Fotografias ilustrativas.' : '© ' + new Date().getFullYear() + ' ' + (legal.length ? legal.join(' / ') : n.nome)),
      demo ? h('a', { href: '?editar' }, 'Abrir template para edição')
        : params.has('editar') && CONFIG.modoDemo ? h('a', { href: location.pathname }, 'Ver demonstração') : null,
      f.credito ? f.creditoUrl ? externo(f.creditoUrl, f.credito) : h('span', null, f.credito) : null)));
}

function flutuante() {
  if (!on('botaoFlutuante')) return;
  const botao = reservar(C.textos.botaoCurto, 'btn--cta flutuante');
  $('#flutuante').replaceWith(botao);
  const heroEl = $('#hero');
  const inicio = $('#datas') || heroEl;
  const fim = $('#reservar');
  const rodape = $('#rodape');
  const topo = $('#topo');
  const ctas = [...document.querySelectorAll('main .btn--cta')];
  const atualizar = () => {
    const limite = topo.offsetHeight;
    const ctaVisivel = ctas.some(cta => {
      const { height, top, bottom } = cta.getBoundingClientRect();
      return height > 0 && bottom > limite && top < innerHeight;
    });
    botao.toggleAttribute('data-visivel', !ctaVisivel &&
      inicio.getBoundingClientRect().bottom <= limite && fim.getBoundingClientRect().top >= innerHeight);
  };
  let frame = 0;
  const agendar = () => {
    if (frame) return;
    frame = requestAnimationFrame(() => { frame = 0; atualizar(); });
  };
  if ('IntersectionObserver' in window) {
    let observer, altura;
    const observar = () => {
      if (altura === topo.offsetHeight) return;
      altura = topo.offsetHeight;
      observer?.disconnect();
      observer = new IntersectionObserver(agendar, { rootMargin: `-${altura}px 0px`, threshold: [0, .01] });
      for (const el of new Set([heroEl, inicio, fim, rodape, ...ctas])) observer.observe(el);
      agendar();
    };
    observar();
    if ('ResizeObserver' in window) new ResizeObserver(observar).observe(topo);
    else addEventListener('resize', observar, { passive: true });
  } else addEventListener('scroll', agendar, { passive: true });
  addEventListener('resize', agendar, { passive: true });
  atualizar();
}

let lbI = 0;
function abrirLb(i) {
  const dialog = $('#lightbox');
  lbI = i;
  mostrarLb();
  if (!dialog.open) dialog.showModal();
}

function mostrarLb() {
  const dialog = $('#lightbox');
  const item = lbItens[lbI];
  if (!item) return;
  const figure = $('figure', dialog);
  const caption = $('figcaption', figure);
  $('img', figure)?.remove();
  figure.prepend(foto(item.src, { ...item, eager: true }));
  caption.textContent = limpo(item.legenda);
  caption.hidden = !caption.textContent;
  dialog.setAttribute('aria-label', 'Galeria de fotos, imagem ' + (lbI + 1) + ' de ' + lbItens.length);
}

function iniciarLb() {
  const dialog = $('#lightbox');
  const x = $('[data-lb=x]', dialog), prev = $('[data-lb=prev]', dialog), next = $('[data-lb=next]', dialog);
  x.append(icon('close'));
  prev.append(icon('prev'));
  next.append(icon('next'));
  x.autofocus = true;
  prev.hidden = next.hidden = lbItens.length < 2;
  const navegar = k => {
    lbI = (lbI + k + lbItens.length) % lbItens.length;
    mostrarLb();
  };
  x.addEventListener('click', () => dialog.close());
  prev.addEventListener('click', () => navegar(-1));
  next.addEventListener('click', () => navegar(1));
  dialog.addEventListener('click', e => { if (e.target === dialog) dialog.close(); });
  dialog.addEventListener('keydown', e => {
    if (!['ArrowRight', 'ArrowLeft'].includes(e.key) || lbItens.length < 2) return;
    e.preventDefault();
    navegar(e.key === 'ArrowRight' ? 1 : -1);
  });
  let x0 = null;
  dialog.addEventListener('touchstart', e => { x0 = e.changedTouches[0].clientX; }, { passive: true });
  dialog.addEventListener('touchend', e => {
    if (x0 == null) return;
    const dx = e.changedTouches[0].clientX - x0;
    if (Math.abs(dx) > 50 && lbItens.length > 1) navegar(dx < 0 ? 1 : -1);
    x0 = null;
  }, { passive: true });
}

let contador;
let totalPendencias = 0;

function atualizarPendencias() {
  const fotos = document.querySelectorAll('img[data-pendente]').length;
  const deveOcultar = demo || totalPendencias || fotos || numeroPendente;
  const robots = $('meta[name="robots"][data-template]');
  if (deveOcultar && !robots) {
    document.head.append(h('meta', { name: 'robots', content: 'noindex, nofollow', 'data-template': true }));
  } else if (!deveOcultar) {
    robots?.remove();
  }
  if (contador) {
    const partes = [totalPendencias + ' textos', fotos + ' fotos', numeroPendente ? 'WhatsApp pendente' : ''].filter(Boolean);
    contador.textContent = 'Pendências: ' + partes.join(', ');
  }
}

function pendencias() {
  const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT, {
    acceptNode: no => no.nodeValue.includes('[TROCAR]') && !no.parentElement?.closest('script, style, noscript')
      ? NodeFilter.FILTER_ACCEPT : NodeFilter.FILTER_SKIP
  });
  const nos = [];
  while (walker.nextNode()) nos.push(walker.currentNode);
  for (const no of nos) {
    const partes = no.nodeValue.split(MARCA);
    totalPendencias += partes.length - 1;
    const f = document.createDocumentFragment();
    partes.forEach((parte, i) => {
      if (i && !modoLimpo) f.append(h('mark', { class: 'pend', hidden: true }, 'Trocar'));
      f.append(i ? parte.trimStart() : parte);
    });
    no.replaceWith(f);
  }
  const metadados = [C.seo.titulo, C.seo.descricao].filter(Boolean).join(' ');
  if (!demo) totalPendencias += (metadados.match(MARCA) || []).length;
  atualizarPendencias();
}

function barraCampos() {
  if (!demo && !previa) return;
  const campos = [
    ['.topo .marca', 'Nome e marca', 'marca'],
    ['.hero-palco', 'Mídia de abertura', 'foto'],
    ['.hero-content', 'Título e apresentação', 'abertura'],
    ['.consulta-titulo', 'WhatsApp de reservas', 'bloco'],
    ['#quartos .sec-head', 'Acomodações'],
    ['#sobre .sec-head', 'História da pousada'],
    ['#comodidades .sec-head', 'Comodidades'],
    ['#galeria .sec-head', 'Fotos da galeria'],
    ['#por-que-direto .sec-head', 'Vantagens da reserva direta'],
    ['#como-funciona .sec-head', 'Como reservar'],
    ['#como-chegar .sec-head', 'Endereço e rotas'],
    ['#perguntas .sec-head', 'Dúvidas e políticas'],
    ['.final-in', 'Chamada final'],
    ['.rodape-legal', 'Dados legais e créditos']
  ];
  if (demo) for (const [s, rotulo, posicao = 'bloco'] of campos) {
    $(s)?.prepend(h('span', { class: 'marca-campo marca-campo--' + posicao }, rotulo));
  }
  contador = h('span', { class: 'campos-contagem', hidden: true });
  const toggle = h('button', { class: 'alternar-campos', type: 'button', 'aria-pressed': 'false' }, 'Mostrar campos editáveis');
  toggle.addEventListener('click', () => {
    const visiveis = document.body.classList.toggle('campos-visiveis');
    toggle.setAttribute('aria-pressed', String(visiveis));
    toggle.textContent = (visiveis ? 'Ocultar' : 'Mostrar') + ' campos editáveis';
    contador.hidden = !visiveis;
    for (const marca of document.querySelectorAll('mark.pend')) marca.hidden = !visiveis;
  });
  $('#topo').prepend(h('div', { class: 'barra-campos', 'data-demonstracao': demo },
    h('div', { class: 'container' },
      h('span', { class: 'barra-campos-longo' }, 'Modelo demonstrativo da JL Devs'),
      h('span', { class: 'barra-campos-curto' }, 'Modelo JL Devs'), toggle, contador)));
}

function scriptLocal(src) {
  return new Promise((resolve, reject) => {
    const script = h('script', { src, onload: resolve, onerror: reject });
    document.head.append(script);
  });
}

let vendorCena;
function carregarVendorCena() {
  if (!vendorCena) {
    vendorCena = scriptLocal(asset('vendor/gsap.min.js'))
      .then(() => scriptLocal(asset('vendor/ScrollTrigger.min.js')))
      .then(() => {
        window.gsap.registerPlugin(window.ScrollTrigger);
        window.ScrollTrigger.config({ ignoreMobileResize: true });
      });
  }
  return vendorCena;
}

function iniciarCena() {
  const src = C.hero.cena;
  if (!src) return;
  const arquivos = [src.video, src.videoMobile, src.videoRetrato, src.videoRetratoLeve].filter(Boolean);
  const cfg = {
    ...src,
    codecsModernos: src.codecsModernos ?? arquivos.some(caminhoFlow),
    formatosModernos: src.formatosModernos ?? [src.poster, src.posterRetrato, src.final, src.finalRetrato].some(caminhoFlow)
  };
  const disponivel = src => constaNoFlow(src);
  const temVideo = arquivos.some(src => disponivel(src)
    || (cfg.codecsModernos !== false && /\.mp4$/i.test(src)
      && ['.av1.mp4', '.hevc.mp4'].some(ext => disponivel(src.replace(/\.mp4$/i, ext)))));
  if (!temVideo) return;

  const heroEl = $('#hero');
  const deck = $('.hero-deck', heroEl);
  const palco = $('.hero-palco', heroEl);
  const canvas = h('canvas', { class: 'hero-cena', 'aria-hidden': 'true' });
  let cena, tween, preparando = false, tentou = false, videoPronto = false, geracao = 0;
  let perto = !('IntersectionObserver' in window), agendado = false;
  const pagina = () => document.readyState === 'complete' && !document.hidden;
  const permitido = () => !movimento.matches && !economizarDados() && innerHeight >= 510;

  function soltarPin() {
    if (tween) {
      tween.scrollTrigger.kill(true);
      tween.kill();
      tween = null;
    }
    delete canvas.dataset.ready;
    delete palco.dataset.cenaAtiva;
    delete heroEl.dataset.etapa;
  }

  function fixar() {
    if (!videoPronto || tween || !permitido() || !pagina() || !perto || deck.offsetHeight > innerHeight + 2) return;
    if (heroEl.getBoundingClientRect().bottom <= innerHeight * .3) return;
    const controle = { progresso: 0 };
    tween = window.gsap.to(controle, {
      progresso: 1,
      ease: 'none',
      onUpdate: () => {
        cena?.setProgress(controle.progresso);
        if (controle.progresso > .82) heroEl.dataset.etapa = 'encerramento';
        else delete heroEl.dataset.etapa;
      },
      scrollTrigger: {
        trigger: heroEl,
        pin: deck,
        start: 'top top',
        end: () => '+=' + Math.round(innerHeight * (innerWidth < 700 ? 1.5 : 1.8)),
        scrub: .55,
        anticipatePin: 1
      }
    });
    canvas.dataset.ready = '';
    palco.dataset.cenaAtiva = '';
  }

  function sincronizar() {
    if (!permitido()) {
      if (cena || preparando) {
        geracao++;
        preparando = false;
        tentou = false;
        videoPronto = false;
        soltarPin();
        cena?.dispose();
        cena = null;
        canvas.remove();
      }
      return;
    }
    if (!perto || !pagina()) {
      cena?.stop();
      return;
    }
    if (cena) {
      cena.start();
      cena.carregarMidia();
      fixar();
      return;
    }
    if (tentou || agendado || preparando) return;
    agendado = true;
    const carregar = async () => {
      agendado = false;
      if (!pagina() || !perto || !permitido() || tentou) return;
      tentou = preparando = true;
      const trecho = ++geracao;
      try {
        const [{ createCena }] = await Promise.all([import('./cena-video.js'), carregarVendorCena()]);
        if (trecho !== geracao) return;
        palco.append(canvas);
        cena = createCena(canvas, {
          cena: cfg, disponivel, agendarMidia: sincronizar,
          onVideoReady: () => {
            videoPronto = true;
            fixar();
          },
          onVideoError: () => { videoPronto = false; soltarPin(); }
        });
        sincronizar();
      } catch {
        canvas.remove();
      } finally {
        if (trecho === geracao) preparando = false;
      }
    };
    if ('requestIdleCallback' in window) requestIdleCallback(carregar, { timeout: 1500 });
    else setTimeout(carregar, 350);
  }

  if ('IntersectionObserver' in window) {
    new IntersectionObserver(([entry]) => {
      perto = entry.isIntersecting;
      sincronizar();
    }, { rootMargin: '180px 0px' }).observe(heroEl);
  }
  addEventListener('load', sincronizar, { once: true });
  movimento.addEventListener('change', sincronizar);
  navigator.connection?.addEventListener('change', sincronizar);
  document.addEventListener('visibilitychange', sincronizar);
  let frame;
  let larguraHero = heroEl.clientWidth;
  addEventListener('resize', () => {
    if (frame) return;
    frame = requestAnimationFrame(() => {
      frame = 0;
      const largura = heroEl.clientWidth;
      if (tween && largura !== larguraHero) window.ScrollTrigger.refresh();
      larguraHero = largura;
      if (tween && deck.offsetHeight > innerHeight + 2) soltarPin();
      cena?.resize();
      sincronizar();
    });
  }, { passive: true });
  addEventListener('pagehide', e => {
    if (!e.persisted) cena?.dispose();
  });
  sincronizar();
}

function montar() {
  aplicarTema();
  seo();
  const secoes = renderSections({
    C, h, sec, secHead, foto, midiaDisponivel, limpo, rich, fill, on, icon,
    waBtn, reservar, escolherQuarto, mapsUrl, telHref, demo, previa, asset, abrirLb, lbItens
  });
  $('#conteudo').append(...[hero(), consulta(), ...secoes, ctaFinal()].filter(Boolean));
  const nav = [['quartos', 'quartos'], ['sobre', 'sobre'], ['galeria', 'galeria'], ['como-chegar', 'comoChegar'], ['perguntas', 'faq']]
    .filter(([id]) => document.getElementById(id))
    .map(([id, chave]) => ({ id, label: C.textos.nav[chave] || 'A pousada' }));
  cabecalho(nav);
  rodape(nav);
  flutuante();
  if (lbItens.length) iniciarLb();
  refreshWa();
  comportamentos();
  barraCampos();
  pendencias();
  jsonld();
  iniciarCena();
}

montar();
