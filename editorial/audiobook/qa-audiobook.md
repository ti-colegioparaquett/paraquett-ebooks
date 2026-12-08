# QA do audiolivro — Meu filho só fica no quarto

Data: 2026-12-08. Arquivo final: `output/audiobook/final/meu-filho-so-fica-no-quarto.m4b` (13,8 MB, ignorado pelo git como todo `output/`). Amostra: `output/audiobook/amostra/amostra-abertura.wav`. Capítulos brutos: `output/audiobook/capitulos/cap-*.wav` (+ `.vtt` com o texto de cada frase).

## Motor, voz e licenças

| Item | Valor |
|---|---|
| CLI | ebook2audiobook 26.11.25 (`.tools/e2a-cli/bin/ebook2audiobook`, `E2A_HOME=~/.paraquett-e2a`) |
| Motor | `--tts_engine kokoro_tts`: Kokoro-82M v1.0, GGUF q8_0 (`audio-cpp/audio.cpp-gguf/Kokoro-82M-GGUF/kokoro-82m-q8_0.gguf`), executado pelo audio.cpp v0.9.5 (pacote macos-arm64-cpu), CPU |
| Voz | **pf_dora** (feminina, pt-BR), voz nativa que o e2a associa a `por` (`lib/conf_models.py`, `voice_ids`). O CLI não permite escolher outra voz nativa (pm_alex, pm_santa); `--voice` é só para arquivo de clonagem/conversão — não usado |
| Licença do modelo e das vozes | Apache 2.0 — https://huggingface.co/hexgrad/Kokoro-82M (o repositório GGUF declara a licença original Apache-2.0 para o Kokoro) |
| audio.cpp | Apache 2.0 (ShugoAI LLC) — https://github.com/0xShug0/audio.cpp |
| Fonemização | eSpeak-ng (GPL-3.0), ferramenta local usada pelo Kokoro para português; não impõe licença ao áudio gerado |
| XTTS / clonagem | Não usados. O e2a 26.11.25 baixaria `speakers_xtts.pth` (coqui/XTTS-v2, CPML) e o GGUF do Seed-VC (GPL-3.0) mesmo com Kokoro; ambos foram substituídos por marcadores inertes (`npm run audio:kokoro`) e a geração roda com `HF_HUB_OFFLINE=1`. Nenhum dos dois foi baixado |
| Telemetria | `DO_NOT_TRACK=1` (o log não mostra o aviso “Crash reports: ON”) |
| APIs pagas | Nenhuma |

Comando por capítulo (mesmos argumentos de `argsFor` em `server/audiobook.js`):
`ebook2audiobook --headless --ebook <cap>.txt --language por --tts_engine kokoro_tts --device CPU --output_format wav --output_dir output/audiobook/capitulos`, com `E2A_HOME=~/.paraquett-e2a DO_NOT_TRACK=1 HF_HUB_OFFLINE=1`. Tempo de geração: 34 s a 171 s por capítulo (~17 min no total, Mac arm64 de 8 GB).

## Montagem

FFmpeg: capítulos concatenados com 1,5 s de silêncio entre eles; loudnorm em duas passagens (alvo I −18 LUFS, TP −3,5 dBTP, LRA 11; modo dinâmico); AAC mono 96 kbit/s, 44,1 kHz; 11 marcadores de capítulo; metadados título “Meu filho só fica no quarto”, autor/artista “Colégio Paraquett”, gênero Audiobook, comentário com motor, voz e licença; capa = página 1 de `public/sources/primeiro-guia.pdf` (642×909, JPEG).

## Medições

**Duração total: 25 min 05 s (1504,8 s).** Loudness integrado **−18,4 LUFS**, LRA 4,6 LU, pico verdadeiro **−3,3 dBTP** (medido no M4B final). Os WAV brutos do motor ficam todos entre −19,1 e −19,5 LUFS (pico −0,2 a −0,5 dBFS), ou seja, nível uniforme entre capítulos antes da normalização.

| Capítulo (marcador no M4B) | Início | Duração | Conferência por transcrição* |
|---|---|---|---|
| Abertura | 0:00 | 1:25 | 0,96 |
| Capítulo 1. Por que meu filho se isola no quarto? | 1:26 | 1:29 | 0,97 |
| Capítulo 2. É fase ou é sinal de alerta? | 2:57 | 1:46 | 0,94 |
| Capítulo 3. Comece por você | 4:44 | 1:13 | 0,98 |
| Capítulo 4. Como conversar sem brigar | 5:59 | 3:36 | 0,96 |
| Capítulo 5. 15 dicas para atrair a atenção do seu filho | 9:36 | 3:52 | 0,88 |
| Capítulo 6. Combinados de celular em família | 13:29 | 5:28 | 0,96 |
| Capítulo 7. Plano de 7 dias para reaproximação | 18:59 | 1:51 | 0,94 |
| Capítulo 8. Quando procurar ajuda | 20:51 | 2:18 | 0,90 |
| Capítulo 9. Checklist final | 23:10 | 1:21 | 0,79 |
| Encerramento | 24:32 | 0:33 | 0,91 |

\* Similaridade de palavras (0–1) entre o texto de síntese e a transcrição local com whisper.cpp (`ggml-small`, pt), em blocos de 30 s. Valores abaixo de 1 vêm sobretudo de números escritos em algarismos pelo whisper, grafias das pronúncias adaptadas e cortes de palavra entre blocos. Todos os trechos sinalizados como “faltando” (cap. 2 “Escola…”, cap. 5 “Dica treze…”, cap. 9 “Fontes…”, encerramento “Meu filho só fica no quarto…”) foram retranscritos isoladamente pelo horário do `.vtt` e **estão no áudio**: era o whisper pulando trecho. Nenhuma frase faltando foi encontrada.

## Pronúncia

Conferido pela transcrição (o whisper reconheceu a palavra pretendida):
- “Colégio Paraquete” (Paraquett) — ok na abertura e no encerramento.
- checklist, bullying, hobbies, youtubers, pizza, on-line, Google Family Link, Android, iPhone, SUS, SAMU, sbp.com.br e cvv.org.br — reconhecidos como as palavras originais.

Pontos que pedem escuta humana:
1. **“Guia prático para pais”** (abertura) foi transcrito como “para paz”, e “pais e responsáveis” como “pais irresponsáveis” — provável ambiguidade de transcrição (ligação “pais_e”), mas confira os dois trechos (0:00–0:30).
2. **UBS e CAPSi** (cap. 8, ~0:35): transcrito como “O B.S. e C.A.P.C.I.” — conferir se “u bê ésse” e “Cápsi” soam naturais.
3. **gov.br/secom** (cap. 9): transcrito “gov.br/second” — conferir “Sécom”.
4. **Telefones** (cap. 8): “um, oito, oito” e “um, nove, dois”. A primeira versão emendava o 188 com “vinte e quatro horas” (“um, oito, oito, vinte e quatro horas”); o texto foi refeito (“…ou pelo site… O atendimento funciona vinte e quatro horas.”) e o capítulo 8 regenerado. Confirme que os números ficaram claros.
5. **Entonação de perguntas e falas entre aspas**: o texto de síntese não tem aspas; as frases prontas (cap. 4, 6, 7) devem soar como fala, não como narração corrida. Kokoro com pf_dora tem prosódia neutra; avalie se é aceitável para o público.
6. **Números nos títulos**: “Capítulo 5. 15 dicas…” com algarismos aparece só nos marcadores do M4B; a narração diz “quinze”.

## O que exige escuta humana antes de publicar

- Ouvir o livro inteiro (25 min) ao menos uma vez, com atenção aos itens acima, a pausas entre seções e a qualquer palavra truncada.
- Decidir se a voz sintética pf_dora é adequada à identidade do colégio (há só uma voz feminina pt-BR no Kokoro; as masculinas pm_alex/pm_santa exigiriam mudança no e2a).
- **Validação de conteúdo pendente**: as páginas 22 (telas e sono) e 23 (segurança digital) foram narradas como estão no manuscrito e continuam sujeitas à validação profissional obrigatória; os contatos da escola (p. 28) e a orientação sobre denúncia (p. 23) não estão no áudio (ver `alteracoes-narracao.md`). Ao resolver, edite `roteiro-narracao.md`, rode `node editorial/audiobook/gerar-narracao.mjs` e regenere só os capítulos 6 e 8.
- Informar no material de divulgação que a narração é sintética.

## Como regenerar

1. `npm run audio:kokoro` (uma vez; baixa o Kokoro e grava os marcadores inertes).
2. `node editorial/audiobook/gerar-narracao.mjs`.
3. Para cada `cap-*.txt`: o comando acima (ou a aba Audiobook do estúdio, que usa os mesmos argumentos).
4. Montagem: concatenação + loudnorm + M4B com capítulos via FFmpeg, como descrito em “Montagem”.
