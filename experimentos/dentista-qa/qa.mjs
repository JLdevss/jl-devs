import { access, mkdir, readFile, writeFile } from 'node:fs/promises';
import { join, relative } from 'node:path';
import { fileURLToPath } from 'node:url';
import { setTimeout as pausa } from 'node:timers/promises';
import { parseArgs } from 'node:util';
import { abrirChromium, aguardar } from './chromium.mjs';
import { prepararAuditoria } from './pagina.mjs';
import { testarPousada } from './interacoes.mjs';

const raiz = fileURLToPath(new URL('../../', import.meta.url));
const templates = {
  dentista: { titulo: 'Dentista', politica: 'CFO' },
  estetica: { titulo: 'Estética', politica: 'Comunicação de estética' },
  pousada: { titulo: 'Pousada' }
};
const seletorGatilho = '#hero,.hero,#hero .hero-deck,.hero .hero-deck';
const perfis = [
  { nome: 'desktop', largura: 1440, altura: 900, dpr: 1, mobile: false },
  { nome: 'mobile', largura: 390, altura: 844, dpr: 3, mobile: true }
];
const termosCFO = [
  [/\bantes\s+e\s+depois\b/iu, 'antes e depois'],
  [/\bantes\s*\/\s*depois\b/iu, 'antes/depois'],
  [/\bresultado\s+garantido\b/iu, 'resultado garantido'],
  [/\bgarant\p{L}*/iu, 'garant'],
  [/\bo\s+melhor\b/iu, 'o melhor'],
  [/\ba\s+melhor\b/iu, 'a melhor'],
  [/R\s*\$/u, 'R$'],
  [/\bpre[çc]os?\b/iu, 'preço'],
  [/\bpromo\p{L}*/iu, 'promo'],
  [/\bdescontos?\b/iu, 'desconto'],
  [/\b100\s*%/u, '100%'],
  [/\bsem\s+dor\b/iu, 'sem dor'],
  [/\bindolor(?:es)?\b/iu, 'indolor']
];
const termosEstetica = [
  [/\bantes\s*(?:e|\/|×|x|versus)\s*depois\b/iu, 'antes e depois'],
  [/\bresultado(?:s)?\s+(?:garantido|definitivo|comprovado|imediato|permanente)s?\b/iu, 'promessa de resultado'],
  [/\b(?:garantimos|garantido[s]?|elimina[mr]?)\b/iu, 'promessa de resultado'],
  [/\b(?:[oa]s?\s+melhor(?:es)?|superior(?:es)?|imperd[ií]ve(?:l|is)|incompar[aá]ve(?:l|is)|inigual[aá]ve(?:l|is)|[uú]nic[oa]\s+(?:cl[ií]nica|tratamento))\b/iu, 'superlativo'],
  [/R\s*\$|\b\d+(?:[.,]\d+)?\s*reais\b/iu, 'preço em reais'],
  [/\b(?:pre[çc]os?|promo[çc][aã]o|promo[çc][õo]es|descontos?)\b/iu, 'preço ou promoção'],
  [/\b100\s*%/u, '100%'],
  [/\b(?:sem\s+(?:dor|riscos?)|indolor(?:es)?)\b/iu, 'promessa de segurança']
];
const slug = texto => texto.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 54);
const normalizar = texto => texto.replace(/\s+/g, ' ').trim();
const unica = itens => [...new Set(itens)];
const celula = valor => String(valor).replaceAll('|', '\\|').replaceAll('\n', ' ');
const tabela = (titulos, linhas) => [
  '| ' + titulos.join(' | ') + ' |',
  '| ' + titulos.map(() => '---').join(' | ') + ' |',
  ...linhas.map(linha => '| ' + linha.map(celula).join(' | ') + ' |')
].join('\n');

function dataPasta(data) {
  const p = n => String(n).padStart(2, '0');
  return data.getFullYear() + p(data.getMonth() + 1) + p(data.getDate()) + '-' + p(data.getHours()) + p(data.getMinutes()) + p(data.getSeconds());
}

function verificarTermos(textos, termos) {
  const achados = new Map();
  for (const texto of textos) {
    const corpo = normalizar(texto);
    for (const [expressao, termo] of termos) {
      for (const match of corpo.matchAll(new RegExp(expressao.source, expressao.flags + 'g'))) {
        const amostra = corpo.slice(Math.max(0, match.index - 38), match.index + match[0].length + 54).trim();
        achados.set(termo + '|' + amostra, { termo, amostra });
      }
    }
  }
  return [...achados.values()];
}

async function abrirPagina(browser, url, perfil, movimentoReduzido = false) {
  const { mandar, avaliar } = browser;
  await mandar('Emulation.setDeviceMetricsOverride', {
    width: perfil.largura, height: perfil.altura, deviceScaleFactor: perfil.dpr, mobile: perfil.mobile
  });
  await mandar('Emulation.setTouchEmulationEnabled', { enabled: perfil.mobile, maxTouchPoints: 1 });
  await mandar('Emulation.setEmulatedMedia', {
    features: [{ name: 'prefers-reduced-motion', value: movimentoReduzido ? 'reduce' : 'no-preference' }]
  });
  const destino = new URL(url);
  destino.searchParams.set('v', String(Date.now()));
  const nav = await mandar('Page.navigate', { url: destino.href });
  if (nav.errorText) throw new Error(nav.errorText);
  await aguardar(async () => {
    try {
      return await avaliar(`location.href === ${JSON.stringify(destino.href)} && document.readyState !== 'loading' && Boolean(document.querySelector('main h1'))`);
    } catch {
      return false;
    }
  }, 'HTML de ' + perfil.nome);
  await avaliar(`Promise.race([document.fonts.ready, new Promise(r => setTimeout(r, 2500))]).then(() => true)`);
  await avaliar('(' + prepararAuditoria.toString() + ')()');
  await avaliar(`Promise.race([Promise.all([...document.images].filter(img => img.getClientRects().length).map(img => {
    if (img.loading === 'lazy') img.loading = 'eager';
    return img.decode().catch(() => {});
  })), new Promise(r => setTimeout(r, 3500))]).then(() => true)`);
  await pausa(260);
}

async function salvarCaptura(browser, pasta, arquivo, clip) {
  const r = await browser.mandar('Page.captureScreenshot', {
    format: 'webp', quality: 84, captureBeyondViewport: Boolean(clip), ...(clip ? { clip } : {})
  });
  await writeFile(join(pasta, arquivo), Buffer.from(r.data, 'base64'));
}

async function contrasteRaster(browser, itens, clip) {
  const { avaliar, mandar } = browser;
  if (!itens.length) return [];
  await avaliar(`(() => {
    const style = document.createElement('style');
    style.id = 'template-qa-fundo';
    style.textContent = '* { color: transparent !important; -webkit-text-fill-color: transparent !important; text-shadow: none !important; }';
    document.head.append(style);
  })()`);
  let dados;
  try {
    dados = (await mandar('Page.captureScreenshot', {
      format: 'png', captureBeyondViewport: Boolean(clip), ...(clip ? { clip } : {})
    })).data;
  } finally {
    await avaliar('document.querySelector("#template-qa-fundo")?.remove()');
  }
  return avaliar(`templateQa.amostrarFundo(${JSON.stringify(dados)}, ${JSON.stringify(itens)}, ${JSON.stringify(clip || null)})`);
}

async function estadoMidia(browser, ramo, mobile) {
  const { avaliar } = browser;
  const fontes = await avaliar(`(() => {
    const config = typeof CONFIG === 'object' ? CONFIG : null;
    if (!config || config.hero?.cena?.ativa === false) return [];
    const flow = config.midiaFlow;
    const demo = config.modoDemo && config.negocio?.nome?.includes('[TROCAR]');
    const cena = config.hero?.cena || (demo ? flow?.cena : null);
    const horizontais = [cena?.video, cena?.videoMobile];
    const retratos = [cena?.videoRetrato, cena?.videoRetratoLeve];
    const fontes = ${mobile} ? [...retratos, ...horizontais] : horizontais;
    return fontes.filter(src => {
      if (!src) return false;
      const prefixo = '/${ramo}/assets/cena/';
      if (!flow || !src.startsWith(prefixo)) return true;
      const nome = 'cena/' + src.slice(prefixo.length);
      return flow.arquivos === true || Array.isArray(flow.arquivos) && flow.arquivos.some(item =>
        item === nome || item === nome.replace(/\\.mp4$/i, '.av1.mp4') || item === nome.replace(/\\.mp4$/i, '.hevc.mp4')
      );
    });
  })()`);
  const nomes = mobile ? ['cena-retrato-leve.mp4', 'cena-retrato.mp4', 'cena.mp4'] : ['cena.mp4'];
  const caminho = join(raiz, 'public', ramo, 'assets', 'cena');
  const copiada = (await Promise.all(nomes.map(nome => access(join(caminho, nome)).then(() => true, () => false)))).some(Boolean);
  return { configurada: fontes.length > 0, copiada };
}

async function capturarHero(browser, pasta, perfil, ramo, midia) {
  const { avaliar } = browser;
  const resultados = [], capturas = [], textos = [], pendencias = [], credenciais = [], problemas = [];
  const consultarPin = `window.ScrollTrigger?.getAll().find(t => t.pin && t.trigger?.matches(${JSON.stringify(seletorGatilho)}))`;
  const consultarVideo = `document.querySelector('#hero video,.hero video')`;
  if (midia.configurada) {
    try {
      await aguardar(() => avaliar(`Boolean(${consultarPin}) && Boolean(${consultarVideo}?.readyState >= 2)`), 'vídeo e pin do hero', 10500);
    } catch (erro) {
      problemas.push(erro.message + '.');
    }
  }
  const pin = await avaliar(`Boolean(${consultarPin})`);
  const cena = [];
  if (!pin && !midia.configurada) {
    pendencias.push(midia.copiada
      ? 'O MP4 existe no diretório, mas a cena está desativada para este perfil. Capturas de 50% e 100% e teste de scrub foram pulados.'
      : 'Vídeo pendente. Capturas de 50% e 100% e teste de scrub foram pulados.');
    if (ramo === 'pousada' && !await avaliar(`[...document.querySelectorAll('#hero img,.hero img')].some(img => img.complete && img.naturalWidth && img.checkVisibility({ checkOpacity: true, checkVisibilityCSS: true }))`)) {
      problemas.push('A imagem estática do hero não está visível e carregada.');
    }
  }
  for (const progresso of [0, 0.5, 1]) {
    const nome = progresso * 100 + '%';
    if (!pin && progresso) continue;
    await avaliar(`(() => {
      const t = ${consultarPin};
      const p = ${progresso};
      window.scrollTo({ top: t ? Math.round(t.start + (t.end - t.start) * p) : 0, behavior: 'instant' });
    })()`);
    if (pin) {
      try {
        await aguardar(() => avaliar(`(() => {
          const el = document.querySelector('#hero .hero-progresso span,.hero .hero-progresso span');
          return !el || Math.abs(new DOMMatrix(getComputedStyle(el).transform).a - ${progresso}) < 0.015;
        })()`), 'progresso de ' + nome, 2400);
      } catch {
        pendencias.push('O indicador do hero não confirmou ' + nome);
      }
    }
    if (midia.configurada && pin) {
      try {
        const medirCena = `(() => {
          const video = ${consultarVideo};
          if (!video || video.seeking || !Number.isFinite(video.duration)) return false;
          return Math.abs(video.currentTime - video.duration * ${progresso}) <= 0.25
            && { atual: video.currentTime, duracao: video.duration };
        })()`;
        const estado = await aguardar(() => avaliar(medirCena), 'tempo do vídeo em ' + nome, 3800);
        cena.push({ etapa: nome, ...estado });
      } catch (erro) {
        problemas.push(erro.message + '.');
      }
    }
    await pausa(230);
    const arquivo = perfil.nome + '-hero-' + progresso * 100 + '.webp';
    await salvarCaptura(browser, pasta, arquivo);
    capturas.push({ arquivo, nome: 'Hero ' + nome });
    textos.push(await avaliar('document.body.innerText'));
    if (ramo === 'dentista') credenciais.push({ etapa: nome, ...await avaliar('templateQa.credenciais()') });
    const itens = await avaliar(`templateQa.textos(document.body, 'viewport').filter(x => x.complexo)`);
    resultados.push(...(await contrasteRaster(browser, itens)).map(x => ({ ...x, secao: x.secao + ' (hero ' + nome + ')' })));
  }
  return { resultados, capturas, textos, pendencias, credenciais, cena, problemas };
}

async function capturarSecoes(browser, pasta, perfil, abertura) {
  const { avaliar } = browser;
  await avaliar(`scrollTo({top:0,behavior:'instant'})`);
  await pausa(180);
  const secoes = await avaliar('templateQa.partes()');
  const capturas = [], contraste = [];
  for (const secao of secoes) {
    const arquivo = perfil.nome + '-' + String(secao.ordem).padStart(2, '0') + '-' + slug(secao.nome) + '.webp';
    if (secao.hero) {
      if (abertura) {
        await writeFile(join(pasta, arquivo), await readFile(join(pasta, abertura.arquivo)));
        capturas.push({ arquivo, nome: secao.nome });
      }
      continue;
    }
    const clip = await avaliar(`(() => {
      const el = document.querySelectorAll('header,main > *,footer')[${secao.indice}];
      const r = el.getBoundingClientRect();
      const x = Math.max(0, Math.floor(r.left + scrollX));
      const y = Math.max(0, Math.floor(r.top + scrollY));
      const scale = Math.min(1, 1/devicePixelRatio, 12000/r.height);
      return { x, y, width: Math.max(1,Math.min(document.documentElement.clientWidth-x,Math.ceil(r.width))), height: Math.max(1,Math.ceil(r.height)), scale };
    })()`);
    await salvarCaptura(browser, pasta, arquivo, clip);
    capturas.push({ arquivo, nome: secao.nome });
    const itens = await avaliar(`templateQa.textos(document.querySelectorAll('header,main > *,footer')[${secao.indice}], 'pagina').filter(x => x.complexo)`);
    contraste.push(...await contrasteRaster(browser, itens, clip));
  }
  return { capturas, contraste };
}

async function testarFoco(browser) {
  const { avaliar, mandar } = browser;
  await avaliar(`(() => { document.activeElement?.blur();scrollTo({top:0,behavior:'instant'});templateQa.iniciarFoco(); })()`);
  await pausa(100);
  const passos = [];
  for (let i = 1; i <= 15; i++) {
    const tecla = { key: 'Tab', code: 'Tab', windowsVirtualKeyCode: 9, nativeVirtualKeyCode: 9 };
    await mandar('Input.dispatchKeyEvent', { ...tecla, type: 'keyDown' });
    await mandar('Input.dispatchKeyEvent', { ...tecla, type: 'keyUp' });
    await pausa(60);
    const foco = await avaliar('templateQa.foco()');
    passos.push({ ordem: i, ...foco });
  }
  return passos;
}

async function montarFolha(browser, pasta, perfil, capturas, titulo) {
  await browser.mandar('Page.navigate', { url: 'about:blank' });
  await aguardar(() => browser.avaliar(`location.href === 'about:blank'`), 'área da folha de contato');
  const arquivos = await Promise.all(capturas.map(async c => ({
    nome: c.nome, dados: (await readFile(join(pasta, c.arquivo))).toString('base64')
  })));
  const dados = await browser.avaliar(`(async () => {
    const arquivos = ${JSON.stringify(arquivos)};
    const colunas = ${perfil.mobile ? 4 : 3};
    const w = ${perfil.mobile ? 220 : 340}, h = 320, margem = 16;
    const imagens = await Promise.all(arquivos.map(async arq => {
      const img = new Image();
      img.src = 'data:image/webp;base64,' + arq.dados;
      await img.decode();
      return img;
    }));
    const canvas = document.createElement('canvas');
    canvas.width = margem * 2 + colunas * w;
    canvas.height = 60 + Math.ceil(imagens.length / colunas) * h;
    const ctx = canvas.getContext('2d');
    ctx.fillStyle = '#e6ece7'; ctx.fillRect(0,0,canvas.width,canvas.height);
    ctx.fillStyle = '#18211f'; ctx.font = 'bold 20px system-ui';
    ctx.fillText('${titulo} · ${perfil.nome} ${perfil.largura}×${perfil.altura} · DPR ${perfil.dpr}', margem, 30);
    for (const [i,img] of imagens.entries()) {
      const x = margem + i % colunas * w, y = 48 + Math.floor(i / colunas) * h;
      ctx.fillStyle = '#fff'; ctx.fillRect(x,y,w-12,h-13);
      const escala = Math.min((w-28)/img.width,(h-54)/img.height);
      ctx.drawImage(img,x + (w-12-img.width*escala)/2,y+8,img.width*escala,img.height*escala);
      ctx.fillStyle = '#18211f'; ctx.font = '14px system-ui';
      ctx.fillText(arquivos[i].nome,x+8,y+h-25,w-28);
    }
    return canvas.toDataURL('image/webp',0.88).split(',')[1];
  })()`);
  const arquivo = perfil.nome + '-contato.webp';
  await writeFile(join(pasta, arquivo), Buffer.from(dados, 'base64'));
  return arquivo;
}

function escreverRelatorio(pasta, dados) {
  const { resultado, problemas, erros, larguras, achados, falha, url, template, verificacoes } = dados;
  const linhas = [
    '# QA do template ' + template.titulo, '', 'Página verificada: ' + url, '',
    'Resultado: **' + (problemas.length ? 'FALHA' : 'APROVADO') + '**. Código de saída: ' + (problemas.length ? '1' : '0') + '.', ''
  ];
  if (problemas.length) linhas.push('## Regras bloqueadoras', '', ...problemas.map(x => '- ' + x), '');
  if (falha) linhas.push('A execução foi interrompida: ' + falha.message, '');
  linhas.push('## Largura', '', tabela(['Teste', 'Viewport', 'Documento', 'Excesso'], larguras.map(x => [x.nome, x.viewport + ' px', x.documento + ' px', Math.max(0, x.documento-x.viewport) + ' px'])), '');
  if (template.politica) {
    linhas.push('## ' + template.politica, '', achados.length
      ? tabela(['Regra', 'Trecho'], achados.map(x => [x.termo,x.amostra])) : 'Nenhuma ocorrência detectada.', '');
  }
  linhas.push('## Console e rede', '', erros.length
    ? tabela(['Perfil', 'Erro'], erros.map(x => [x.perfil,x.mensagem])) : 'Nenhum erro capturado.', '');
  if (verificacoes.length) {
    linhas.push('## Preferência de movimento reduzido', '', ...verificacoes.map(x => '- ' + x), '');
  }
  for (const item of resultado) {
    const falhas = item.contraste.filter(x => !x.complexo && x.proporcao < x.limite);
    const manual = item.contraste.filter(x => x.complexo);
    linhas.push('## ' + item.perfil.nome, '',
      (item.folha ? '[Folha de contato](' + item.folha + ')' : '') + ' ' + item.capturas.map(x => '[' + x.nome + '](' + x.arquivo + ')').join(' · '), '',
    );
    if (item.credenciais.length) {
      linhas.push('### Responsável técnico e CRO', '',
        tabela(['Hero', 'Perto do topo', 'Rodapé'], item.credenciais.map(x => [x.etapa,x.topo.junto ? x.topo.numero : 'par RT/CRO ausente',x.rodape.junto ? x.rodape.numero : 'par RT/CRO ausente'])), '');
    }
    if (item.cena.length) {
      linhas.push('### Vídeo do hero controlado pela rolagem', '',
        tabela(['Progresso', 'Tempo do vídeo', 'Duração'], item.cena.map(x => [x.etapa, x.atual.toFixed(2) + ' s', x.duracao.toFixed(2) + ' s'])), '');
    }
    if (item.interacoes.length) {
      linhas.push('### Interações', '',
        tabela(['Teste', 'Resultado'], item.interacoes.map(x => [x.nome, x.passou ? 'Aprovado' : x.detalhe])), '');
    }
    linhas.push(
      '### Imagens', '', item.imagens.length ? tabela(['Origem', 'Observação'], item.imagens.map(x => [x.origem,x.problema])) : 'As imagens visíveis carregaram e têm atributo alt.', '',
      '### Contraste de texto', '', 'Amostras: ' + item.contraste.length + '. Abaixo do mínimo: ' + falhas.length + '. Fundos complexos para revisão: ' + manual.length + '.', ''
    );
    if (falhas.length) linhas.push(tabela(['Seção', 'Elemento', 'Trecho', 'Medido', 'Mínimo'], falhas.map(x => [x.secao,x.elemento,x.trecho,x.proporcao.toFixed(2)+':1',x.limite+':1'])), '');
    if (manual.length) linhas.push(tabela(['Revisão visual do fundo', 'Trecho'], manual.map(x => [x.secao,x.trecho])), '');
    linhas.push('### Foco nos primeiros 15 Tabs', '', tabela(['Tab', 'Alvo', 'Indicador visível', 'Alvo encoberto'], item.foco.map(x => [x.ordem,x.alvo || '(sem foco na página)',x.indicador ? 'sim' : 'não',x.alvo ? x.encoberto ? 'sim' : 'não' : '—'])), '');
    if (item.perfil.mobile) linhas.push('### Alvos efetivos menores que 44 × 44 px', '',
      item.alvos.length ? tabela(['Alvo', 'Largura do elemento', 'Altura do elemento'], item.alvos.map(x => [x.alvo,x.largura+' px',x.altura+' px'])) : 'Nenhum alvo abaixo de 44 × 44 px na amostragem.', '');
    if (item.pendencias.length) linhas.push(...item.pendencias.map(x => '- ' + x), '');
  }
  linhas.push('## Método e limites', '',
    'Erros de execução, console ou rede e excesso horizontal nos tamanhos testados bloqueiam a entrega. O QA bloqueia também infrações nas regras do ramo e regressões nas interações exercitadas.', '',
    'O contraste usa cores CSS computadas e composição de fundos sólidos. Em fundos complexos, oculta o texto temporariamente e amostra o fundo rasterizado. O tamanho de toque usa uma grade de elementFromPoint; as dimensões da tabela são as da caixa CSS. Contraste, foco e toque são amostrais. [WCAG 2.2 — contraste mínimo](https://www.w3.org/WAI/WCAG22/Understanding/contrast-minimum.html)', '');
  if (template.politica) linhas.push('O scanner de comunicação é lexical, e o registro é conferido no texto apresentado pelo template.', '');
  if (template.titulo === 'Pousada') linhas.push('A auditoria sinaliza avaliações sem identificação demonstrativa no modelo e avaliações em dados estruturados. A origem de avaliações reais requer revisão editorial.', '');
  return writeFile(join(pasta, 'relatorio.md'), linhas.join('\n'));
}

async function main() {
  const { values } = parseArgs({ options: { ramo: { type: 'string', default: 'dentista' } } });
  const { ramo } = values;
  if (!Object.hasOwn(templates, ramo)) {
    throw new Error('Use --ramo estetica, --ramo pousada ou --ramo dentista.');
  }
  const template = templates[ramo];
  const url = 'http://127.0.0.1:4173/' + ramo + '/';
  const pasta = join(raiz, 'public', ramo, 'verification', dataPasta(new Date()));
  await mkdir(pasta, { recursive: true });
  const resultado = [], problemas = [], larguras = [], termosEncontrados = [], verificacoes = [];
  const consoleMap = new Map(), requisicoes = new Map();
  let perfilAtual = 'inicial', falha;
  let browser;
  function registrar(mensagem, imagem = false) {
    const chave = perfilAtual + '|' + mensagem;
    consoleMap.set(chave, { perfil: perfilAtual, mensagem, imagem });
  }
  try {
    const servidor = await fetch(url, { method: 'HEAD', signal: AbortSignal.timeout(4000) });
    if (!servidor.ok) throw new Error('A página local respondeu HTTP ' + servidor.status);
    browser = await abrirChromium();
    browser.observar(({ method, params }) => {
      if (method === 'Runtime.exceptionThrown') {
        registrar(params.exceptionDetails.exception?.description || params.exceptionDetails.text);
      } else if (method === 'Runtime.consoleAPICalled' && (params.type === 'error' || params.type === 'assert')) {
        registrar(params.args.map(x => x.value ?? x.description ?? x.type).join(' '));
      } else if (method === 'Log.entryAdded' && params.entry.level === 'error' && params.entry.source !== 'network') {
        registrar(params.entry.text + (params.entry.url ? ' · ' + params.entry.url : ''));
      } else if (method === 'Network.requestWillBeSent') {
        requisicoes.set(params.requestId, params.request.url);
      } else if (method === 'Network.responseReceived' && params.response.status >= 400) {
        registrar('HTTP ' + params.response.status + ' · ' + params.response.url, params.type === 'Image');
      } else if (method === 'Network.loadingFailed' && !params.canceled) {
        registrar(params.errorText + ' · ' + (requisicoes.get(params.requestId) || 'URL indisponível'), params.type === 'Image');
      }
    });
    for (const perfil of perfis) {
      perfilAtual = perfil.nome;
      await abrirPagina(browser, url, perfil);
      larguras.push({ nome: perfil.largura + ' px', ...await browser.avaliar('templateQa.medidaLargura()') });
      const midia = await estadoMidia(browser, ramo, perfil.mobile);
      const hero = await capturarHero(browser, pasta, perfil, ramo, midia);
      problemas.push(...hero.problemas.map(problema => perfil.nome + ': ' + problema));
      const secoes = await capturarSecoes(browser, pasta, perfil, hero.capturas[0]);
      const contraste = [...await browser.avaliar('templateQa.textos().filter(x => !x.complexo)'), ...hero.resultados, ...secoes.contraste];
      const imagens = await browser.avaliar('templateQa.imagens()');
      const conteudo = await browser.avaliar(`templateQa.conteudo(${JSON.stringify(ramo)})`);
      problemas.push(...conteudo.problemas.map(problema => perfil.nome + ': ' + problema));
      const alvos = perfil.mobile ? await browser.avaliar('templateQa.tamanhos()') : [];
      const foco = await testarFoco(browser);
      const capturas = [...hero.capturas, ...secoes.capturas];
      if (template.politica) {
        const termos = ramo === 'dentista' ? termosCFO : termosEstetica;
        termosEncontrados.push(...verificarTermos([...hero.textos, ...conteudo.textos], termos));
      }
      const interacoes = ramo === 'pousada' ? await testarPousada(browser, perfil) : [];
      for (const teste of interacoes.filter(x => !x.passou)) problemas.push(perfil.nome + ': ' + teste.nome + '. ' + teste.detalhe);
      const item = {
        perfil, capturas, contraste, imagens, foco, alvos, interacoes,
        credenciais: hero.credenciais, pendencias: hero.pendencias, cena: hero.cena
      };
      resultado.push(item);
      item.folha = await montarFolha(browser, pasta, perfil, capturas, template.titulo);
    }
    for (const largura of [360, 320]) {
      perfilAtual = largura + ' px';
      await abrirPagina(browser, url, { ...perfis[1], largura, nome: perfilAtual });
      larguras.push({ nome: perfilAtual, ...await browser.avaliar('templateQa.medidaLargura()') });
    }
    if (ramo === 'pousada') {
      perfilAtual = 'movimento reduzido';
      await abrirPagina(browser, url, { ...perfis[1], nome: perfilAtual }, true);
      const estatico = await browser.avaliar(`(() => {
        const foto = [...document.querySelectorAll('#hero img,.hero img')].some(img =>
          img.complete && img.naturalWidth && img.checkVisibility({ checkOpacity: true, checkVisibilityCSS: true }));
        const pin = window.ScrollTrigger?.getAll().some(t => t.pin && t.trigger?.matches(${JSON.stringify(seletorGatilho)}));
        return foto && !pin && !document.querySelector('#hero video,.hero video');
      })()`);
      if (estatico) verificacoes.push('Imagem estática visível, sem pin e sem vídeo.');
      else problemas.push('O hero não caiu para a imagem estática com movimento reduzido.');
    }
    await pausa(350);
  } catch (erro) {
    falha = erro;
    problemas.push('Falha operacional do QA.');
  } finally {
    await browser?.fechar().catch(erro => {
      falha ??= erro;
      problemas.push('A sessão temporária do Chromium não encerrou corretamente.');
    });
  }
  const erros = [...consoleMap.values()];
  for (const item of resultado) {
    item.imagens.push(...erros.filter(x => x.perfil === item.perfil.nome && x.imagem).map(x => ({
      origem: x.mensagem, problema: 'Solicitação de imagem falhou'
    })));
    for (const credencial of item.credenciais) {
      if (!credencial.topo.junto || !credencial.rodape.junto) {
        problemas.push('Par RT/CRO ausente em ' + item.perfil.nome + ', hero ' + credencial.etapa + '.');
      }
    }
  }
  const achados = [...new Map(termosEncontrados.map(x => [x.termo + '|' + x.amostra, x])).values()];
  if (achados.length) problemas.push(template.politica + ': ' + unica(achados.map(x => x.termo)).join(', ') + '.');
  if (erros.length) problemas.push(erros.length + ' erro(s) de console/rede.');
  for (const x of larguras) if (x.documento > x.viewport) problemas.push('Excesso horizontal no teste de ' + x.nome + ': ' + (x.documento-x.viewport) + ' px.');
  await escreverRelatorio(pasta, { resultado, problemas, erros, larguras, achados, falha, url, template, verificacoes });
  const contrastes = resultado.flatMap(x => x.contraste);
  const avisos = {
    imagens: resultado.flatMap(x => x.imagens).length,
    contraste: contrastes.filter(x => !x.complexo && x.proporcao < x.limite).length,
    fundos: contrastes.filter(x => x.complexo).length,
    foco: resultado.flatMap(x => x.foco).filter(x => !x.indicador || x.encoberto).length,
    alvos: resultado.flatMap(x => x.alvos).length
  };
  console.log('QA ' + template.titulo + ' — ' + (problemas.length ? 'FALHA' : 'APROVADO'));
  console.log('Relatório: ' + relative(raiz, join(pasta, 'relatorio.md')));
  console.log('Largura: ' + larguras.map(x => x.nome + ' ' + x.documento + '/' + x.viewport + ' px').join(' · '));
  if (template.politica) console.log(template.politica + ': ' + achados.length + ' ocorrência(s)');
  console.log('Console/rede: ' + erros.length + ' erro(s)');
  console.log('Avisos: ' + Object.entries(avisos).map(([k,v]) => k + ' ' + v).join(' · '));
  for (const problema of problemas) console.log('- ' + problema);
  if (falha) console.error(falha.message);
  process.exitCode = problemas.length ? 1 : 0;
}

main().catch(erro => { console.error(erro.message); process.exitCode = 1; });
