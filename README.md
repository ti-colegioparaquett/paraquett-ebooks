# Paraquett · Estúdio editorial
Ferramenta local institucional do Colégio Paraquett. A identidade segue o site oficial do colégio (`paraquett-site`): tokens em `brand/tokens.json`, regras em `brand/sistema-de-design.md` e resumo em `DESIGN.md`. Cores e fontes continuam editáveis no estúdio. As fontes Baloo 2 e Montserrat são servidas localmente (`@fontsource`), sem Google Fonts. O logo padrão (`public/brand/m27-smiley.png`) vem da campanha Matrícula 2027 e aguarda confirmação do colégio como marca institucional.

Execute `npm install` e `npm run dev`. O estúdio abre em http://127.0.0.1:5174 (porta fixa em `package.json`). Abra `/?studio=1#brand`.

Marca, cores, fontes, arte, movimento, som, texto, convidados e divulgação são editáveis. Projetos ficam no localStorage; exporte JSON para backup. Edições anteriores são guardadas ao criar outra. HTML independente, manuscrito Markdown, roteiro, texto de campanha e capa SVG podem ser baixados. EPUB, DOCX e PDF A5 são gerados localmente pela aba Edição interativa (`server/export.js`, pandoc + tectonic + rsvg-convert; relatório em `editorial/qa-exportacoes.md`).

O PDF enviado está em `public/sources/`: 21 páginas extraídas, ainda sujeitas a revisão. A edição ampliada de 30 páginas, audiobook renderizado e episódio completo não estão produzidos. Voz do navegador é apenas prévia. A skill fornecida está em `.tools/editorial-studio`, com renderizador local de áudio via macOS say e FFmpeg. Sem integração com APIs pagas, sem upload externo e sem publicação automática.

`npm run build` compila a aplicação. `npm test` usa Playwright e Chrome; o `playwright.config.js` inicia `npm run dev` em 5174 (ou reaproveita um servidor já aberto nessa porta).

## ebook2audiobook local
A aba Audiobook usa um serviço do Vite para executar o CLI sem shell, com idioma `por`, CPU e saída M4B/MP3/WAV. O lançador instalado nesta sessão é 26.11.25. Reinstale com `npm run audio:setup`.

Referência: https://github.com/DrewThomasson/ebook2audiobook

A primeira execução do CLI instala o ambiente e modelos em `~/.paraquett-e2a` (ou `E2A_HOME`). A primeira instalação exige pelo menos 15 GB livres em disco; isso é uma margem operacional, não uma garantia do tamanho final. Antes do livro completo, gere e ouça uma amostra antes do livro completo. Confira a licença do modelo efetivamente selecionado pelo motor para uso institucional. Não há clonagem de voz configurada nem aceite automático de licenças.

`E2A_BIN` pode apontar para um CLI já instalado. Jobs e áudios ficam em `output/audiobook`; cada job grava `job.json` e é recarregado quando o servidor reinicia (uma geração interrompida pelo reinício aparece como falha). O serviço funciona em `npm run dev`, não no HTML estático de `dist`. O CLI roda localmente; sua instalação baixa dependências/modelos públicos. Sem adaptação para podcast de dois apresentadores nesta integração.
