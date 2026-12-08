# Relatório de QA — execução do plano (2026-12-08)

Branch: `feat/plano-completo`. Testes automatizados: `npm test` (Playwright, 16 testes) e `npm run build`.

## Entregas verificadas
| Frente | Resultado | Verificação | Detalhe |
|---|---|---|---|
| Base técnica | Porta 5174, Playwright com webServer, jobs persistentes | 16/16 testes | — |
| Identidade | Tokens do site oficial, fontes offline, contraste AA | capturas `.impeccable/review/` | `brand/sistema-de-design.md` |
| Texto | 21 páginas revisadas (44 correções) + 9 novas = 30 | revisão contra o PDF | `editorial/registro-alteracoes.md` |
| Afirmações | 82 levantadas; 26 exigem validação profissional | — | `editorial/registro-afirmacoes.md` |
| EPUB | 0 erros / 0 avisos | epubcheck 5.4 | `editorial/qa-exportacoes.md` |
| PDF | 30 páginas A5, fontes embutidas | inspeção visual de páginas renderizadas | idem |
| DOCX | estrutura íntegra (30 títulos, listas, tabelas) | pandoc docx→md | não aberto no Word |
| Audiobook | M4B 25min05s, 11 capítulos, −18,4 LUFS, pico −3,3 dBTP | ffprobe + transcrição whisper | `editorial/audiobook/qa-audiobook.md` |
| Podcast | MP3 12min57s, −16,3 LUFS, 1.894 palavras | ffprobe + transcrição whisper | `editorial/podcast/notas-episodio.md` |
| Divulgação | 5 artes SVG/PNG + textos + checklist | inspeção visual | `editorial/divulgacao/` |

## Não verificado por máquina (exige pessoa)
- Escuta integral do audiobook e do podcast (pronúncias listadas nos relatórios de áudio).
- DOCX no Word/LibreOffice e EPUB em leitor real (Apple Books, Kindle).
- Validação profissional das recomendações de saúde e segurança.

## Bloqueios para publicação
Ver `editorial/revisao-final-pendencias.md`: validação de saúde, marcadores `[confirmar…]` (p. 23 e 28), logo smiley (campanha Matrícula 2027, sem SVG), pronúncia de "Paraquett", aprovação de textos, áudio e peças.

## Limitações conhecidas
- Vozes sintéticas locais (Kokoro pf_dora; macOS Luciana/Eddy no podcast) — adequadas como prévia institucional.
- ebook2audiobook 26.11.25 baixa arquivos do XTTS mesmo com Kokoro; contornado por `scripts/audio-kokoro-prepare.sh` + `HF_HUB_OFFLINE=1`.
- A instalação do e2a instalou pacotes Homebrew (llvm@15, cmake, espeak-ng, sox, tesseract etc.), `uv` e Python 3.12 em `~/.local`.
- Estado salvo no navegador com 21 páginas não recebe as 30 páginas automaticamente; criar nova edição ou limpar o projeto.
- Áudios finais ficam em `output/` (ignorado pelo git).
