export function renderSections({
  C, h, sec, secHead, foto, limpo, rich, fill, on, icon, waBtn, reservar,
  escolherQuarto, mapsUrl, telHref, demo, previa, abrirLb, lbItens, midiaDisponivel,
}) {
  const tx = C.textos;
  const fotoDe = (item, opcoes) => foto(item.foto || item.src, {
    alt: item.alt, fallback: item.fallback, altFallback: item.altFallback, ...opcoes,
  });

  function quartos() {
    if (!on('quartos') || !C.quartos?.length) return null;

    let ativo = 0;
    const botoes = [];
    const paineis = C.quartos.map((q, i) => {
      const nome = q.nome || 'Quarto ' + (i + 1);
      const consultar = on('consultaDatas') ? h('button', {
        class: 'btn btn--cta', type: 'button', onclick: () => escolherQuarto(nome),
      }, tx.botaoQuarto) : waBtn({
        texto: tx.botaoQuarto, cls: 'btn--cta', tpl: C.whatsapp.mensagemQuarto, extra: { quarto: nome },
      });
      return h('div', {
        class: 'quarto', id: 'quarto-' + i, role: 'tabpanel',
        'aria-labelledby': 'quarto-aba-' + i, tabindex: '0', hidden: i !== 0,
      },
      h('div', { class: 'quarto-foto' }, fotoDe(q, { w: 1800, h: 1200, rotulo: limpo(nome), i })),
      h('div', { class: 'quarto-corpo' },
        h('h3', null, nome),
        q.capacidade ? h('p', { class: 'quarto-cap' }, q.capacidade) : null,
        q.descricao ? h('p', { class: 'quarto-desc' }, q.descricao) : null,
        q.comodidades?.length ? h('ul', { class: 'quarto-itens', role: 'list', 'aria-label': 'Comodidades do quarto' },
          q.comodidades.map(c => h('li', null, c))) : null,
        q.precoTexto ? h('p', { class: 'quarto-preco' }, q.precoTexto) : null,
        consultar));
    });

    function selecionar(i) {
      const aba = botoes[i];
      if (ativo !== i) {
        paineis[ativo].hidden = true;
        botoes[ativo].setAttribute('aria-selected', 'false');
        botoes[ativo].tabIndex = -1;
        ativo = i;
        paineis[i].hidden = false;
        aba.setAttribute('aria-selected', 'true');
        aba.tabIndex = 0;
      }
      aba.focus({ preventScroll: true });
      const alvo = aba.getBoundingClientRect();
      const faixa = seletor.getBoundingClientRect();
      if (alvo.left < faixa.left) seletor.scrollLeft += alvo.left - faixa.left;
      else if (alvo.right > faixa.right) seletor.scrollLeft += alvo.right - faixa.right;
    }

    C.quartos.forEach((q, i) => {
      botoes.push(h('button', {
        type: 'button', class: 'quarto-opcao', id: 'quarto-aba-' + i, role: 'tab',
        tabindex: i === 0 ? 0 : -1, 'aria-selected': String(i === 0), 'aria-controls': 'quarto-' + i,
        onclick: () => selecionar(i),
        onkeydown: e => {
          const ultimo = botoes.length - 1;
          const indice = { ArrowLeft: i === 0 ? ultimo : i - 1, ArrowRight: i === ultimo ? 0 : i + 1, Home: 0, End: ultimo }[e.key];
          if (indice === undefined) return;
          e.preventDefault();
          selecionar(indice);
        },
      }, q.nome || 'Quarto ' + (i + 1)));
    });

    const seletor = h('div', {
      class: 'quartos-escolha', role: 'tablist', 'aria-label': 'Tipos de acomodação',
    }, botoes);

    return sec('quartos', 'sec-quartos', secHead('quartos', tx.quartosTitulo, tx.quartosIntro), [
      seletor, paineis, tx.quartosNota ? h('p', { class: 'quartos-nota' }, fill(tx.quartosNota)) : null,
    ]);
  }

  function sobre() {
    const s = C.sobre;
    if (!on('sobre') || !s?.paragrafos?.length) return null;
    const imagem = fotoDe(s, { w: 1200, h: 1500, rotulo: 'Ambiente da pousada' });
    const detalhe = s.detalhe && midiaDisponivel(s.detalhe.foto, s.detalhe.fallback)
      ? h('div', { class: 'sobre-detalhe' }, fotoDe(s.detalhe, { w: 1200, h: 900, rotulo: 'Detalhe da pousada' })) : null;

    return sec('sobre', 'sec-sobre', secHead('sobre', s.titulo), h('div', {
      class: 'sobre-grid' + (detalhe ? ' sobre-grid--duas-fotos' : ''),
    },
    h('div', { class: 'sobre-foto' }, imagem),
    h('div', { class: 'sobre-corpo' },
      h('div', { class: 'sobre-texto' },
        s.paragrafos.map(p => h('p', null, fill(p))),
        s.assinatura ? h('p', { class: 'sobre-assinatura' }, s.assinatura) : null),
      detalhe)));
  }

  function comodidades() {
    if (!on('comodidades') || !C.comodidades?.length) return null;
    return sec('comodidades', 'sec-comodidades', secHead('comodidades', tx.comodidadesTitulo, tx.comodidadesIntro),
      h('ul', { class: 'amen', role: 'list' }, C.comodidades.map(c => h('li', null,
        c.icone ? icon(c.icone) : null,
        h('div', null, h('strong', null, c.nome), c.detalhe ? h('p', null, c.detalhe) : null)))));
  }

  function galeria() {
    if (!on('galeria')) return null;
    const fotos = C.galeria?.filter(g => midiaDisponivel(g.src, g.fallback));
    if (!fotos?.length) return null;

    const grade = h('div', { class: 'galeria-grid' });
    const secao = sec('galeria', 'sec-galeria sec--escura', secHead('galeria', tx.galeriaTitulo, tx.galeriaIntro), grade, 'escura');
    const temLightbox = on('lightbox');

    function distribuir(tiles) {
      const linhas = [];
      for (let i = 0; i < tiles.length;) {
        const faltam = tiles.length - i;
        const tamanho = faltam === 4 ? 2 : Math.min(faltam, 3);
        linhas.push(h('div', { class: 'galeria-linha galeria-linha--' + tamanho }, tiles.slice(i, i + tamanho)));
        i += tamanho;
      }
      grade.replaceChildren(...linhas);
    }

    const tiles = fotos.map((g, i) => {
      const w = g.w || 1800;
      const height = g.h || 1200;
      const item = { ...g, w, h: height, legenda: g.legenda || g.rotulo || '' };
      if (temLightbox) lbItens.push(item);
      const tile = h(temLightbox ? 'button' : 'div', {
        class: 'tile', type: temLightbox ? 'button' : null,
        'aria-haspopup': temLightbox ? 'dialog' : null,
        onclick: temLightbox ? () => abrirLb(lbItens.indexOf(item)) : null,
      }, temLightbox ? h('span', { class: 'vh' }, g.alt === '' ? 'Ampliar foto ' + (i + 1) : 'Ampliar foto: ') : null);

      function removerTile() {
        const indice = lbItens.indexOf(item);
        if (indice >= 0) lbItens.splice(indice, 1);
        tile.remove();
        const restantes = [...grade.querySelectorAll('.tile')];
        if (restantes.length) distribuir(restantes);
        else secao.hidden = true;
      }

      tile.append(fotoDe(g, { w, h: height, rotulo: g.rotulo || 'Foto ' + (i + 1), i, onUnavailable: removerTile }));
      if (temLightbox) tile.append(icon('expand', 'tile-expandir'));
      return tile;
    });

    distribuir(tiles);
    return secao;
  }

  function reservas() {
    const direto = on('porQueDireto') && C.porQueDireto?.pontos?.length ? C.porQueDireto : null;
    const passos = on('comoFunciona') ? C.comoFunciona?.passos : null;
    const temPassos = Boolean(passos?.length);
    if (!direto && !temPassos) return null;

    const id = direto ? 'por-que-direto' : 'como-funciona';
    const head = direto ? secHead(id, direto.titulo, direto.intro) : secHead(id, tx.comoFuncionaTitulo, tx.comoFuncionaIntro);
    const pontos = direto ? h('ul', { class: 'pontos', role: 'list' }, direto.pontos.map(p => h('li', null,
      h('h3', null, p.titulo), h('p', null, p.texto)))) : null;
    const trilho = temPassos ? h('ol', { class: 'passos', role: 'list' }, passos.map((s, i) => h('li', null,
      h('span', { class: 'passo-n', 'aria-hidden': 'true' }, String(i + 1)),
      h(direto ? 'h4' : 'h3', null, s.titulo), h('p', null, s.texto)))) : null;
    const etapas = direto && trilho ? h('div', { id: 'como-funciona', class: 'reserva-etapas' },
      h('div', { class: 'sec-head' },
        h('h3', { id: 'como-funciona-t' }, rich(fill(tx.comoFuncionaTitulo))),
        tx.comoFuncionaIntro ? h('p', { class: 'lead' }, fill(tx.comoFuncionaIntro)) : null), trilho) : trilho;

    return sec(id, 'sec-reserva', head, [pontos, etapas,
      direto ? h('div', { class: 'reserva-acoes' }, reservar(tx.botaoCurto, 'btn--cta')) : null]);
  }

  function avaliacoes() {
    const relatos = C.avaliacoes?.filter(a => a?.texto && !a.texto.includes('[TROCAR]'));
    if (demo || !on('avaliacoes') || !relatos?.length) return null;
    return sec('avaliacoes', 'sec-avaliacoes', secHead('avaliacoes', tx.avaliacoesTitulo, tx.avaliacoesIntro),
      h('div', { class: 'avals' }, relatos.map(a => h('figure', { class: 'aval' },
        h('blockquote', null, h('p', null, a.texto)),
        a.autor || a.origem || a.link ? h('figcaption', null,
          a.autor ? h('span', null, a.autor) : null,
          a.origem ? h('cite', null, a.origem) : null,
          a.link ? h('a', { class: 'link', href: a.link, target: '_blank', rel: 'noopener noreferrer' }, 'Ler avaliação original') : null) : null))));
  }

  function comoChegar() {
    if (!on('comoChegar')) return null;
    const n = C.negocio;
    const hr = C.horarios;
    const local = C.comoChegar || {};
    const endereco = [n.bairro, [n.cidade, n.uf].filter(Boolean).join(', ')].filter(Boolean).join(' — ');
    const dados = h('dl', { class: 'dados' },
      endereco || n.rua ? h('div', null, h('dt', null, 'Endereço'), h('dd', null,
        n.rua ? [n.rua, h('br')] : null, endereco, n.cep ? [h('br'), 'CEP ', n.cep] : null)) : null,
      hr.checkin || hr.checkout ? h('div', null, h('dt', null, 'Horários'),
        h('dd', null, hr.checkin ? ['Entrada a partir das ', hr.checkin] : null,
          hr.checkin && hr.checkout ? h('br') : null,
          hr.checkout ? ['Saída até as ', hr.checkout] : null)) : null,
      hr.atendimento ? h('div', null, h('dt', null, 'Atendimento'), h('dd', null, hr.atendimento)) : null);
    const rotas = local.rotas?.length ? h('ul', { class: 'rotas', role: 'list', 'aria-label': 'Rotas' },
      local.rotas.map(r => h('li', null, h('h3', null, r.titulo), h('p', null, r.texto)))) : null;
    const acoes = h('div', { class: 'chegar-acoes' },
      h('a', { class: 'btn btn--cta', href: mapsUrl(), target: '_blank', rel: 'noopener noreferrer' },
        'Ver rota no Google Maps', h('span', { class: 'vh' }, ' (abre em outra aba)')),
      telHref() ? h('a', { class: 'link', href: telHref() }, C.contato.telefone) : null);

    let mapa = null;
    if (on('mapa')) {
      if (C.links.mapaEmbed) mapa = h('iframe', {
        src: C.links.mapaEmbed, title: 'Mapa com a localização de ' + limpo(n.nome),
        loading: 'lazy', referrerpolicy: 'no-referrer-when-downgrade', allowfullscreen: true,
      });
      else if (midiaDisponivel(local.foto, local.fallback)) mapa = fotoDe(local, { w: 1800, h: 1200 });
      else if (previa && !demo) mapa = h('p', { class: 'mapa-nota' }, '[TROCAR] Inclua o mapa em CONFIG.links.mapaEmbed.');
    }

    const atracoes = on('atracoes') && C.atracoes?.length ? h('div', { class: 'atracoes' },
      h('h3', null, tx.atracoesTitulo),
      h('ul', { class: 'atr-lista', role: 'list' }, C.atracoes.map(a => h('li', null,
        h('strong', null, a.nome), a.distancia ? h('span', null, a.distancia) : null,
        a.texto ? h('p', null, a.texto) : null)))) : null;

    return sec('como-chegar', 'sec-chegar', secHead('como-chegar', tx.comoChegarTitulo), [
      h('div', { class: 'chegar' + (mapa ? ' chegar--com-mapa' : '') },
        h('div', { class: 'chegar-texto' }, dados, rotas, acoes),
        mapa ? h('div', { class: 'mapa' }, mapa) : null),
      atracoes,
    ]);
  }

  function faq() {
    if (!on('faq') || !C.faq?.length) return null;
    return sec('perguntas', 'sec-faq', null, h('div', { class: 'faq-grid' },
      h('div', { class: 'sec-head' },
        h('h2', { id: 'perguntas-t' }, rich(fill(tx.faqTitulo))),
        tx.faqIntro ? h('p', { class: 'lead' }, fill(tx.faqIntro)) : null,
        tx.faqBotao ? waBtn({ texto: tx.faqBotao, cls: 'btn--linha' }) : null),
      h('div', { class: 'faq-lista' }, C.faq.map(f => h('details', null,
        h('summary', null, h('span', null, f.p)),
        h('p', { class: 'faq-resp' }, fill(f.r)))))));
  }

  return [quartos(), sobre(), comodidades(), galeria(), reservas(), avaliacoes(), comoChegar(), faq()];
}
