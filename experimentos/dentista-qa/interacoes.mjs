import { aguardar } from './chromium.mjs';

export async function testarPousada(browser, perfil) {
  const { avaliar, mandar } = browser;
  const resultados = [];
  const verificar = async (nome, teste, existe = 'true') => {
    if (!await avaliar(existe)) return;
    try {
      await teste();
      resultados.push({ nome, passou: true });
    } catch (erro) {
      resultados.push({ nome, passou: false, detalhe: erro.message });
    }
  };
  const chave = async (key, codigo) => {
    const tecla = { key, code: key, windowsVirtualKeyCode: codigo, nativeVirtualKeyCode: codigo };
    await mandar('Input.dispatchKeyEvent', { ...tecla, type: 'rawKeyDown' });
    await mandar('Input.dispatchKeyEvent', { ...tecla, type: 'keyUp' });
  };
  const conferir = (expressao, descricao) => aguardar(() => avaliar(expressao), descricao, 1600);
  const clicar = seletor => avaliar(`document.querySelector(${JSON.stringify(seletor)}).click()`);
  const botaoMenu = 'button[aria-controls="menu-secoes"]';
  if (perfil.mobile) {
    await verificar('Menu fecha com Esc e ao perder foco', async () => {
      const seletor = JSON.stringify(botaoMenu);
      const menuAberto = estado => `document.querySelector(${seletor}).getAttribute('aria-expanded') === '${estado}'`;
      await avaliar(`document.querySelector(${seletor}).focus()`);
      await clicar(botaoMenu);
      await conferir(menuAberto(true), 'abertura do menu');
      await chave('Escape', 27);
      await conferir(`${menuAberto(false)} && document.activeElement === document.querySelector(${seletor})`, 'fechamento e retorno de foco com Esc');
      await clicar(botaoMenu);
      await conferir(menuAberto(true), 'segunda abertura do menu');
      await avaliar(`document.querySelector('main a[href],main button').focus()`);
      await conferir(menuAberto(false), 'fechamento ao focar fora do menu');
    }, `Boolean(document.querySelector(${JSON.stringify(botaoMenu)}))`);
  }

  await verificar('Abas dos quartos respondem às setas e exibem o painel correspondente', async () => {
    const tabs = '#quartos [role=tab]';
    const estado = `(() => {
      const abas = [...document.querySelectorAll('${tabs}')];
      const ativa = abas.find(aba => aba.getAttribute('aria-selected') === 'true');
      const painel = document.getElementById(ativa?.getAttribute('aria-controls'));
      return { id: ativa?.id, unica: abas.filter(aba => aba.getAttribute('aria-selected') === 'true').length === 1,
        painelVisivel: Boolean(painel?.checkVisibility()), comFoco: ativa === document.activeElement };
    })()`;
    const primeira = await avaliar(estado);
    if (!primeira.id || !primeira.unica || !primeira.painelVisivel) throw new Error('A seleção inicial das abas é inválida.');
    await avaliar(`document.getElementById(${JSON.stringify(primeira.id)}).focus()`);
    await chave('ArrowRight', 39);
    await conferir(`(() => {
      const atual = ${estado};
      return atual.id && atual.id !== ${JSON.stringify(primeira.id)} && atual.unica && atual.painelVisivel && atual.comFoco;
    })()`, 'ativação da próxima aba pela seta');
  }, "document.querySelectorAll('#quartos [role=tab]').length > 1");

  await verificar('Galeria abre, carrega a foto e devolve o foco com Esc', async () => {
    const tile = '#galeria .galeria-grid button';
    await avaliar(`document.querySelector('${tile}').focus()`);
    await clicar(tile);
    await conferir(`(() => {
      const foto = document.querySelector('dialog[open] img');
      return Boolean(foto?.complete && foto.naturalWidth);
    })()`, 'lightbox aberto com foto carregada');
    await chave('Escape', 27);
    await conferir(`!document.querySelector('dialog[open]') && document.activeElement === document.querySelector('${tile}')`, 'fechamento do lightbox e retorno de foco');
  }, "Boolean(document.querySelector('#galeria .galeria-grid button'))");

  await verificar('Consulta de datas mostra a prévia da mensagem do WhatsApp no modelo', async () => {
    const esperado = await avaliar(`(() => {
      const entrada = document.querySelector('#f-ci'), saida = document.querySelector('#f-co'), hospedes = document.querySelector('#f-h');
      const datas = [1, 3].map(dias => {
        const data = new Date();
        data.setDate(data.getDate() + dias);
        return [data.getFullYear(), data.getMonth() + 1, data.getDate()].map(n => String(n).padStart(2, '0')).join('-');
      });
      [entrada, saida].forEach((campo, i) => {
        campo.value = datas[i];
        campo.dispatchEvent(new Event('change', { bubbles: true }));
      });
      hospedes.value = '2';
      entrada.form.requestSubmit();
      return datas;
    })()`);
    await conferir(`document.querySelector('#reserva-dialog[open]') && Boolean(document.querySelector('#reserva-resumo')?.innerText.trim())`, 'resumo da reserva');
    const resumo = await avaliar("document.querySelector('#reserva-resumo').innerText");
    if (!resumo.includes('quero consultar a disponibilidade') || !resumo.includes('2 hóspedes')) {
      throw new Error('A prévia não contém a mensagem e o número de hóspedes.');
    }
    for (const data of esperado) {
      const [ano, mes, dia] = data.split('-');
      if (!resumo.includes(data) && !resumo.includes(dia + '/' + mes + '/' + ano) && !resumo.includes(dia + '/' + mes)) {
        throw new Error('Uma das datas informadas está ausente no resumo.');
      }
    }
    if (/\[TROCAR\]/i.test(resumo)) throw new Error('O resumo contém um campo [TROCAR].');
    await chave('Escape', 27);
  }, "Boolean(document.querySelector('#datas form,form#datas')) && Boolean(document.querySelector('#reserva-dialog')) && Boolean(document.querySelector('.barra-campos[data-demonstracao]'))");
  return resultados;
}
