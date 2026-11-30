# Paraquett · Estúdio editorial
Ferramenta local institucional do Colégio Paraquett. Identidade proposta editável; não substitui o manual oficial.

Execute `npm install` e `npm run dev`. O Vite informa a porta disponível (nesta sessão, 5175). Abra `/?studio=1#brand`.

Marca, cores, fontes, arte, movimento, som, texto, convidados e divulgação são editáveis. Projetos ficam no localStorage; exporte JSON para backup. Edições anteriores são guardadas ao criar outra. HTML independente, manuscrito, roteiro, texto de campanha e capa SVG podem ser baixados. PDF usa a impressão do navegador.

O PDF enviado está em `public/sources/`: 21 páginas extraídas, ainda sujeitas a revisão. A edição ampliada de 30 páginas, audiobook renderizado e episódio completo não estão produzidos. Voz do navegador é apenas prévia. A skill fornecida está em `.tools/editorial-studio`, com renderizador local de áudio via macOS say e FFmpeg. Sem integração com APIs pagas, sem upload externo e sem publicação automática.

`npm run build` compila a aplicação. `npm test` usa Playwright e Chrome; o servidor deve estar em 5175, conforme `scripts/studio.spec.js`.

## ebook2audiobook local
A aba Audiobook usa um serviço do Vite para executar o CLI sem shell, com idioma `por`, CPU e saída M4B/MP3/WAV. O lançador instalado nesta sessão é 26.11.25. Reinstale com `npm run audio:setup`.

Referência: https://github.com/DrewThomasson/ebook2audiobook

A primeira execução do CLI instala o ambiente e modelos em `~/.paraquett-e2a` (ou `E2A_HOME`). A plataforma exige margem inicial de 15 GB livres; isso é uma margem operacional, não uma garantia do tamanho final. Hoje o computador tem aproximadamente 5,4 GB livres, portanto a síntese real não foi executada. Depois de liberar espaço, gere e ouça uma amostra antes do livro completo. Confira a licença do modelo efetivamente selecionado pelo motor para uso institucional. Não há clonagem de voz configurada nem aceite automático de licenças.

`E2A_BIN` pode apontar para um CLI já instalado. Jobs e áudios ficam em `output/audiobook`; o acompanhamento dos jobs dura a sessão do servidor. O serviço funciona em `npm run dev`, não no HTML estático de `dist`. O CLI roda localmente; sua instalação baixa dependências/modelos públicos. Sem adaptação para podcast de dois apresentadores nesta integração.
