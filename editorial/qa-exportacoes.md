# QA das exportações EPUB, DOCX e PDF (Fase 6)

Data: 2026-12-08. Conteúdo: estado padrão do estúdio (30 páginas de `src/seed.json`, identidade de `brand/tokens.json`).

## Como as exportações são geradas

- Aba **Edição interativa** → botões **Baixar EPUB**, **Baixar DOCX** e **Baixar PDF**. Aba **Texto e páginas** → **Baixar manuscrito Markdown**.
- O navegador envia o projeto (título, subtítulo, autoria, marca, cores, fontes, logo e páginas) para `POST /api/export/{epub|docx|pdf}` (plugin `server/export.js`, ativo só em `npm run dev`).
- O servidor escreve tudo em `output/export/<uuid>/`, roda as ferramentas com `spawn` sem shell, devolve o arquivo e apaga a pasta. Pastas que sobram de um servidor interrompido são apagadas na inicialização seguinte. Fica só o cache de fontes `output/export/fonts/` (cerca de 360 KB).
- Proteções: o servidor recusa outras origens (403), aceita no máximo 8 MB, roda uma exportação por vez (409) e encerra cada ferramenta que passar de 240 s. Erros chegam ao app em linguagem simples (ex.: “pandoc não encontrado. Instale com “brew install pandoc”…”).
- O Markdown canônico vem de `src/markdown.js`, o mesmo código no navegador e no servidor. Ele tem front matter YAML (`title`, `subtitle`, `author`, `lang: pt-BR`) e um `#` por página do manuscrito. Listas com “•” e “1.” viram listas Markdown. Blocos “Rótulo / Chave: valor” repetidos viram tabela (páginas 6 e 7). Os sublinhados de preencher continuam literais.
- Capa: SVG próprio, sem `foreignObject`, com a identidade, o selo, o título com a última palavra em amarelo, o subtítulo e os itens da página 1. `rsvg-convert` renderiza esse SVG em PNG (EPUB) e em PDF vetorial (primeira página do PDF), com `PANGOCAIRO_BACKEND=fc` e um `fonts.conf` que aponta para as fontes da marca. Sem essa variável, o pango do macOS usa CoreText e cai em Helvetica. Sem `rsvg-convert`, a capa usa `qlmanage` (com fontes do sistema). Sem nenhum dos dois, o arquivo sai sem imagem de capa e o app mostra um aviso.
- Fontes: os TTF de Baloo 2 (700, 800) e Montserrat (500, 600, 700, 800, itálicos 500 e 700) são convertidos localmente dos `.woff` do `@fontsource`. O conversor WOFF 1.0 para TTF fica em `server/export.js` e não precisa de dependências. O `OFL.txt` é copiado junto. Não houve download. O EPUB embute os `.woff2` originais.
- A página 1 do manuscrito (“capa”) vira a capa gerada no EPUB e no PDF. Assim, a página N do PDF corresponde à página N do manuscrito, e as referências “(página 19)” continuam certas. O DOCX e o Markdown mantêm a página 1 como texto.

## Comandos executados

```
npm run build                              # ok
npm test                                   # 15 passed (6 novos em scripts/export.spec.js)
epubcheck meu-filho-so-fica-no-quarto.epub
pdfinfo / pdffonts meu-filho-so-fica-no-quarto.pdf
pdftoppm -r 60|80|110 -png …               # páginas em PNG para inspeção
pandoc meu-filho-so-fica-no-quarto.docx -s -t markdown   # DOCX de volta para Markdown
tectonic --keep-logs (mesmo .tex)          # busca de "Overfull" no log: nenhuma ocorrência
```

Os comandos chamam internamente:
- EPUB: `pandoc livro.md --to epub3 --css epub.css --toc --toc-depth=1 --split-level=1 --epub-cover-image cover.png --epub-embed-font=… --metadata publisher=… --metadata date=…`
- DOCX: `pandoc livro.md --to docx --reference-doc reference.docx`. O `reference.docx` é gerado a cada exportação a partir do modelo padrão do pandoc, com Baloo 2 nos títulos, Montserrat no texto, cor principal nos títulos, texto em #3C3F46, idioma pt-BR e quebra de página antes de cada “Título 1”.
- PDF: `pandoc livro.md --pdf-engine=tectonic --include-in-header header.tex --lua-filter pagebreak.lua -V geometry:paperwidth=148mm -V geometry:paperheight=210mm … -V fontsize=11pt`.

## Resultados

| Arquivo | Tamanho | Verificação |
|---|---|---|
| EPUB 3 | 384 KB | EPUBCheck v5.4.0: **0 erros fatais / 0 erros / 0 advertências / 0 informações**. `dc:language` pt-BR, capa `cover-image`, 29 capítulos, nav + toc.ncx, 6 fontes woff2 embutidas. |
| DOCX | 23 KB | Volta para Markdown com título, subtítulo e autoria nos metadados, 30 títulos `#`, listas e as duas tabelas (páginas 6 e 7) intactas. `styles.xml`: Baloo 2 / Montserrat, cor #C8102E, `pageBreakBefore` em Título 1. |
| PDF | 89 KB | 30 páginas A5 (419,5 × 595,3 pt). Todas as fontes embutidas como subconjunto: Baloo2-ExtraBold e Montserrat Medium/SemiBold/Bold/ExtraBold. Título e autoria nos metadados. |

## Inspeção visual do PDF

- **Capa (p. 1):** degradê vermelho da marca, selo e “COLÉGIO PARAQUETT” em Montserrat 800, faixa amarela “Conversas que aproximam.”, “GUIA PRÁTICO PARA PAIS”, título em Baloo 2 com “quarto” em amarelo (sobre vermelho, como pede a regra da marca), subtítulo, os quatro itens da página 1 e a assinatura “Desde 1996 em São Gonçalo”. Sem cortes.
- **Páginas internas (p. 14 e 16):** títulos em Baloo 2 vermelho, texto Montserrat 11 pt alinhado à esquerda com hifenização pt-BR. Listas numeradas começam no número certo (4–9, 10–15), com o nome da dica em negrito. Rodapé com “Colégio Paraquett” e o número da página em vermelho.
- **Tabela (p. 6 e 7):** “Geralmente é fase × Merece atenção” em três colunas, cabeçalho em negrito e linhas espaçadas, tudo dentro da margem. **Lista com lacunas (p. 20 e 25):** fios para preencher dentro da margem.
- **Paginação:** cada página do manuscrito cabe em uma folha A5 e o PDF fecha com exatamente 30 páginas. As páginas mais longas (16, 23 e 29) ocupam cerca de 2/3 da folha.
- **Correções feitas durante o QA:**
  1. Travessão aparecia como “---” nos títulos. Corrigido com `Ligatures=TeX` na fonte de títulos.
  2. Texto subiu de 10 pt para 11 pt, porque as páginas ficavam com muito espaço vazio.
  3. Alinhamento justificado abria espaços grandes na coluna estreita. Trocado por alinhamento à esquerda com hifenização e `\frenchspacing`.
  4. Os sublinhados de preencher passavam da margem direita na p. 20. Agora viram fios de no máximo 10 em, com quebra de linha permitida.
  5. Títulos deixavam uma palavra sozinha na última linha (ex.: “dia”). Corrigido com espaço inseparável entre as duas últimas palavras.
  6. A capa saía em Helvetica. Corrigido com `PANGOCAIRO_BACKEND=fc`.
  7. Montserrat 500 era trocado por Bold na capa. Corrigido apontando para a família exata de cada peso.

## Limitações e pendências

- **DOCX depende das fontes instaladas** no computador de quem abre. Sem Baloo 2 e Montserrat, o Word ou o LibreOffice substituem as fontes. As cores e os estilos se mantêm.
- O DOCX foi verificado pela estrutura (conversão de volta com pandoc e leitura do `styles.xml`). Ele não foi aberto no Word nem no LibreOffice.
- O EPUB foi validado pelo epubcheck e pela estrutura do pacote. A leitura em um app de e-books (Apple Books, Thorium) não foi feita.
- As fontes usam o subconjunto *latin* do @fontsource, que cobre o português. Caracteres fora dele (ex.: letras do latin-ext) cairiam na fonte de substituição.
- Se o usuário escolher Georgia, Palatino, Arial ou Verdana, o PDF usa a fonte do sistema pelo nome, e os títulos ficam com negrito simulado. O EPUB embute só Baloo 2 e Montserrat.
- A primeira geração de PDF numa máquina nova baixa pacotes LaTeX do bundle do tectonic (levou cerca de 107 s aqui). As seguintes levam cerca de 2–4 s.
- `librsvg` (rsvg-convert 2.63.4) foi instalado via Homebrew nesta fase.
- O conteúdo ainda tem marcadores editoriais `[confirmar…]`/`[validar…]` (p. 23 e 28), que aparecem nos arquivos exportados. Eles precisam ser resolvidos antes da publicação (`editorial/revisao-final-pendencias.md`).
