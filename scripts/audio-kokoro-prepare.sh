#!/bin/sh
# Prepara o ebook2audiobook (E2A_HOME) para rodar SOMENTE com o motor Kokoro (Kokoro-82M, Apache 2.0).
#
# Por quê: na versão 26.11.25, o wrapper audio.cpp do e2a (lib/classes/tts_engines/audiocpp.py), mesmo com
# --tts_engine kokoro_tts e sem --voice, baixa dois arquivos que NÃO são usados na síntese com voz nativa:
#   - speakers_xtts.pth do repositório coqui/XTTS-v2 (licença Coqui CPML, não comercial);
#   - SeedVC-MLX-GGUF/seed-vc-mlx-q8_0.gguf (Seed-VC, GPL-3.0; só é carregado se um arquivo de voz for escolhido).
# Este script baixa apenas o GGUF do Kokoro e grava marcadores inertes no lugar desses dois arquivos, e o
# server/audiobook.js roda o CLI com HF_HUB_OFFLINE=1, de modo que nada é baixado do Hugging Face na geração.
set -eu
HOME_E2A="${E2A_HOME:-$HOME/.paraquett-e2a}"
PY="$HOME_E2A/python_env/bin/python"
TTS_DIR="$HOME_E2A/models/tts"
[ -x "$PY" ] || { echo "Ambiente $HOME_E2A/python_env ausente: rode o CLI uma vez (npm run audio:setup) antes." >&2; exit 1; }
mkdir -p "$TTS_DIR"
# 1) Kokoro-82M GGUF (q8_0, ~190 MB) no layout local_dir esperado pelo e2a
"$PY" -I - "$TTS_DIR" <<'EOF'
import sys, os
from huggingface_hub import hf_hub_download
tts = sys.argv[1]
p = hf_hub_download(repo_id='audio-cpp/audio.cpp-gguf', filename='Kokoro-82M-GGUF/kokoro-82m-q8_0.gguf',
                    cache_dir=tts, local_dir=os.path.join(tts, 'audiocpp', 'audio-cpp--audio.cpp-gguf'))
print('Kokoro:', p, os.path.getsize(p) // 2**20, 'MB')
EOF
# 2) Marcador vazio no lugar do GGUF do Seed-VC (nunca carregado sem --voice)
SEED="$TTS_DIR/audiocpp/audio-cpp--audio.cpp-gguf/SeedVC-MLX-GGUF/seed-vc-mlx-q8_0.gguf"
mkdir -p "$(dirname "$SEED")"
[ -s "$SEED" ] || : > "$SEED"
# 3) Marcador com dicionário vazio no lugar de speakers_xtts.pth (cache HF, revisão local "kokoro-only")
XT="$TTS_DIR/models--coqui--XTTS-v2"
mkdir -p "$XT/refs" "$XT/snapshots/kokoro-only"
printf 'kokoro-only' > "$XT/refs/main"
"$PY" -I -c "import sys,torch; torch.save({}, sys.argv[1])" "$XT/snapshots/kokoro-only/speakers_xtts.pth"
echo "Pronto: rode o CLI com --tts_engine kokoro_tts e HF_HUB_OFFLINE=1 DO_NOT_TRACK=1."
