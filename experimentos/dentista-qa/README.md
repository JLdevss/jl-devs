# QA dos templates

Com o diretório `public/` servido em `http://127.0.0.1:4173/`, execute a partir da raiz do projeto.

```powershell
node experimentos/dentista-qa/qa.mjs --ramo pousada
node experimentos/dentista-qa/qa.mjs --ramo estetica
node experimentos/dentista-qa/qa.mjs --ramo dentista
```

O ramo padrão é `dentista`. O script usa Node.js 24 e abre Chrome ou Edge com um perfil temporário. Se o executável estiver em outro local, informe seu caminho em `DENTISTA_QA_CHROME`.

As capturas WebP, folhas de contato e o relatório Markdown ficam em `public/<ramo>/verification/AAAAMMDD-HHMMSS/`. A auditoria captura 1440 × 900 e 390 × 844 (DPR 3 no celular) e verifica também a largura em 320 e 360 px.

- **Dentista** verifica termos CFO e a exibição do par responsável técnico/CRO no topo e no rodapé.
- **Estética** procura antes e depois, preços, promessas de resultado e superlativos. Verifica a responsabilidade e o registro profissionais no rodapé.
- **Pousada** verifica quadros da galeria e a identificação de avaliações demonstrativas. Também exercita o menu móvel, as abas dos quartos, o lightbox, a consulta de datas e o movimento reduzido quando aplicáveis.

A saída é **1** quando falha uma regra do ramo, ocorre erro de execução, console ou rede, aparece excesso horizontal ou falha uma interação exercitada. Com as mídias da cena disponíveis, o relatório verifica a posição do vídeo em 0%, 50% e 100%. Quando esses arquivos estão pendentes, verifica a imagem estática na pousada e sinaliza a verificação do vídeo como pendente.

Alt, foco, contraste e alvos de toque aparecem no relatório. Para caixas CSS menores que 44 × 44 px, a auditoria usa uma grade de `elementFromPoint` e considera expansões clicáveis por pseudo-elementos. A amostragem de contraste, foco e toque e a busca lexical de comunicação orientam a revisão humana.
