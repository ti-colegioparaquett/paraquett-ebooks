# Paraquett · Estúdio editorial
Ferramenta local institucional do Colégio Paraquett. A identidade segue o site oficial do colégio (`paraquett-site`): tokens em `brand/tokens.json`, regras em `brand/sistema-de-design.md` e resumo em `DESIGN.md`. Cores e fontes continuam editáveis no estúdio. As fontes Baloo 2 e Montserrat são servidas localmente (`@fontsource`), sem Google Fonts. O logo padrão (`public/brand/m27-smiley.png`) vem da campanha Matrícula 2027 e aguarda confirmação do colégio como marca institucional.

Execute `npm install` e `npm run dev`. O estúdio abre em http://127.0.0.1:5174 (porta fixa em `package.json`). Abra `/?studio=1#brand`.

Marca, cores, fontes, arte, movimento, som, texto, convidados e divulgação são editáveis. Projetos ficam no localStorage; exporte JSON para backup. Edições anteriores são guardadas ao criar outra. HTML independente, manuscrito Markdown, roteiro, texto de campanha e capa SVG podem ser baixados. EPUB, DOCX e PDF A5 são gerados localmente pela aba Edição interativa (`server/export.js`, pandoc + tectonic + rsvg-convert; relatório em `editorial/qa-exportacoes.md`).

O PDF enviado está em `public/sources/`: 21 páginas extraídas, ainda sujeitas a revisão. A edição ampliada de 30 páginas está em `editorial/manuscrito-30.md`; o audiolivro está em `output/audiobook/final/` (ver seção ebook2audiobook). Voz do navegador é apenas prévia. A skill fornecida está em `.tools/editorial-studio`, com renderizador local de áudio via macOS say e FFmpeg. Sem integração com APIs pagas, sem upload externo e sem publicação automática.

`npm run build` compila a aplicação. `npm test` usa Playwright e Chrome; o `playwright.config.js` inicia `npm run dev` em 5174 (ou reaproveita um servidor já aberto nessa porta).

## Edição online (sem rodar nada no computador)
`npm run build:nuvem` gera em `dist-nuvem/` uma versão estática do estúdio, publicada como página privada no Claude: https://claude.ai/artifact/F6vPofLYyCWj8vLGZTiTtr. Exige FFmpeg (converte o audiobook para MP3). O texto, a marca e as edições ficam no banco da página (`estudio/publicacao` e `edicoes/<id>`, ver `src/cloud.js`), não no localStorage nem no GitHub: para versionar, exporte o projeto ou peça ao Claude que traga o texto salvo para o repositório. Não gera EPUB, DOCX, PDF nem novos áudios; esses dependem do servidor local.

## ebook2audiobook local
A aba Audiobook usa um serviço do Vite (`server/audiobook.js`) para executar o CLI sem shell, com idioma `por`, CPU, saída M4B/MP3/WAV e **motor Kokoro** (`--tts_engine kokoro_tts`). O lançador instalado nesta sessão é 26.11.25. Reinstale com `npm run audio:setup`.

Referência: https://github.com/DrewThomasson/ebook2audiobook

**Motor e voz.** Kokoro-82M (https://huggingface.co/hexgrad/Kokoro-82M, licença **Apache 2.0**, pesos e vozes), executado pelo audio.cpp (Apache 2.0) a partir do GGUF `audio-cpp/audio.cpp-gguf/Kokoro-82M-GGUF/kokoro-82m-q8_0.gguf` (~180 MB). A voz é a nativa que o e2a associa a `por`: **pf_dora** (feminina, pt-BR); o CLI não tem opção para escolher outra voz nativa (pm_alex, pm_santa), e `--voice` recebe um arquivo de áudio para clonagem/conversão, que não usamos. O Kokoro fonemiza o português com eSpeak-ng (GPL-3.0, ferramenta local; não afeta o áudio gerado).

**Por que não XTTS.** O padrão do CLI é XTTS-v2, cuja licença Coqui Public Model License é não comercial, e o e2a a aceita sozinho (`COQUI_TOS_AGREED=1` em `lib/conf.py`). Por isso o motor é sempre passado explicitamente. Mesmo com Kokoro, o e2a 26.11.25 tenta baixar `speakers_xtts.pth` (repositório coqui/XTTS-v2, CPML) e o GGUF do Seed-VC (GPL-3.0), sem usá-los na síntese com voz nativa. Para evitar isso, rode uma vez `npm run audio:kokoro` (`scripts/audio-kokoro-prepare.sh`): o script baixa só o GGUF do Kokoro e grava marcadores inertes no lugar desses dois arquivos. O serviço roda o CLI com `HF_HUB_OFFLINE=1`, então nada é baixado do Hugging Face durante a geração.

**Privacidade.** O spawn define `DO_NOT_TRACK=1`, que desliga os relatórios anônimos de erro que o e2a envia por padrão.

**Disco.** Espaço observado em `~/.paraquett-e2a` (ou `E2A_HOME`): ~2,6 GB de `python_env`, ~3,2 GB de `voices` (amostras de voz que o instalador baixa; não usadas pelo Kokoro), ~0,2 GB de modelos (Kokoro + pacote audio.cpp) e alguns MB temporários por geração. Reserve ~7 GB para a instalação completa; a interface ainda pede 15 GB livres antes da primeira instalação, como margem. Em máquinas com 8 GB de RAM o macOS usa swap durante a geração, que também ocupa disco. Gere e ouça uma amostra antes do livro completo. Não há clonagem de voz configurada.

**Audiolivro produzido.** Narração derivada do manuscrito de 30 páginas em `editorial/audiobook/` (roteiro, pronúncias, registro de alterações e relatório `qa-audiobook.md`); regenere os textos de síntese com `node editorial/audiobook/gerar-narracao.mjs`. Resultado em `output/audiobook/final/meu-filho-so-fica-no-quarto.m4b`.

`E2A_BIN` pode apontar para um CLI já instalado. Jobs e áudios ficam em `output/audiobook`; cada job grava `job.json` e é recarregado quando o servidor reinicia (uma geração interrompida pelo reinício aparece como falha). O serviço funciona em `npm run dev`, não no HTML estático de `dist`. Sem adaptação para podcast de dois apresentadores nesta integração.

## Produção gerada
- Guia de 30 páginas: `editorial/manuscrito-30.md` (aplicado em `src/seed.json`); exportações EPUB/DOCX/PDF pelos botões da aba Edição interativa.
- Audiobook (Kokoro, voz pf_dora): roteiro em `editorial/audiobook/`; áudio em `output/audiobook/final/` (não versionado; regenerar com `npm run audio:kokoro` e a aba Audiobook).
- Podcast "Conversas Paraquett" ep. 1: roteiro, transcrição e notas em `editorial/podcast/`; prévia com vozes do macOS gerada por `.tools/editorial-studio/scripts/studio.py audio` em `output/podcast/` (não versionado).
- Divulgação: `editorial/divulgacao/` (textos, artes, checklist; `sh editorial/divulgacao/render.sh`).
- Antes de publicar: `editorial/revisao-final-pendencias.md` e `editorial/RELATORIO-QA.md`.
