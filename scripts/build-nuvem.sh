#!/bin/sh
# Gera em dist-nuvem/ a edição online do estúdio, publicada como página privada no Claude.
set -eu
cd "$(dirname "$0")/.."
npx vite build --mode nuvem
# A página roda em um quadro isolado: a folha de estilo não pode exigir CORS.
sed -i.bak "s/ crossorigin//g" dist-nuvem/index.html && rm dist-nuvem/index.html.bak
mkdir -p dist-nuvem/brand dist-nuvem/audio
cp public/brand/m27-smiley.png dist-nuvem/brand/
ffmpeg -v error -y -i output/audiobook/final/meu-filho-so-fica-no-quarto.m4b -map 0:a -map_metadata -1 -map_chapters -1 -c:a libmp3lame -b:a 64k dist-nuvem/audio/audiobook.mp3
cp output/podcast/episodio-01-normalizado.mp3 dist-nuvem/audio/podcast-ep1.mp3
# Só os alfabetos usados: o português cabe em latin e latin-ext, e todo navegador atual lê woff2.
find dist-nuvem/assets -type f \( -name '*.woff' -o -name '*-vietnamese-*' -o -name '*-cyrillic-*' -o -name '*-devanagari-*' \) -exec rm {} +
