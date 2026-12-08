# Plano de execução — quadro do orquestrador

Legenda: [ ] pendente · [~] em andamento · [x] concluído · [!] bloqueado (aguarda decisão humana)
Responsáveis: ORQ (orquestrador) · INFRA · DESIGN · FERRAMENTAS · EDITORIAL · EXPORT · AUDIO · PODCAST · LANCAMENTO · HUMANO

## Fase 1 — Base técnica (INFRA)
- [x] 1.1 Porta única em package.json, README e testes
- [x] 1.2 Playwright com baseURL + webServer
- [x] 1.3 Testes de audiobook, podcast e divulgação
- [x] 1.4 Verificar/corrigir importação de projeto JSON
- [x] 1.5 Persistir jobs de audiobook em disco
- [x] 1.6 package.json e README atualizados

## Fase 2 — Ferramentas (FERRAMENTAS)
- [x] 2.1 pandoc
- [x] 2.2 motor de PDF (tectonic) + epubcheck
- [x] 2.3 ebook2audiobook com Kokoro (AUDIO)
- [x] 2.4 Licença: XTTS-v2 (CPML, não comercial) descartado; decisão do usuário: Kokoro (Apache 2.0)

## Fase 3 — Revisão das 21 páginas
- [x] 3.1 Correção da extração (EDITORIAL)
- [x] 3.2 Registro de fontes e afirmações (EDITORIAL)
- [!] 3.3 Validação das recomendações de saúde (HUMANO, revisão final — 15 itens em editorial/registro-afirmacoes.md)
- [x] 3.4 Atualizar seed.json com texto revisado (ORQ)

## Fase 4 — Edição de 30 páginas
- [x] 4.1 Proposta de sumário (EDITORIAL)
- [!] 4.2 Aprovação do sumário (HUMANO, revisão final)
- [x] 4.3 Redação das 9 páginas novas (REDATOR) — 11 afirmações novas p/ validação
- [!] 4.4 Aprovação do texto final (HUMANO, revisão final)

## Fase 5 — Identidade visual
- [x] 5.1 Extrair identidade do repo ti-colegioparaquett/paraquett-site (DESIGN) — decisão do usuário
- [x] 5.2 Tokens, capa e páginas internas (MARCA)
- [x] 5.3 Contraste, mobile, capturas (MARCA)

## Fase 6 — Exportações (EXPORT)
- [x] 6.1 Manuscrito canônico Markdown
- [x] 6.2 HTML, EPUB, DOCX, PDF
- [x] 6.3 epubcheck + inspeção do PDF
- [x] 6.4 Decisão: botões no app via servidor local do Vite

## Fase 7 — Audiobook (AUDIO)
- [x] 7.1 Narração por capítulo
- [x] 7.2 Amostra
- [!] 7.3 Aprovação da amostra (HUMANO, revisão final)
- [x] 7.4 Livro completo M4B

## Fase 8 — Podcast (PODCAST)
- [x] 8.1 Decisão: "Convidado(a)" genérico, sem nome
- [x] 8.2 Roteiro de ~12 min com mapa de fontes
- [!] 8.3 Aprovação do roteiro (HUMANO, revisão final)
- [x] 8.4 Áudio com duas vozes locais (12min57s, -16 LUFS, output/podcast/)
- [x] 8.5 Notas e transcrição

## Fase 9 — Divulgação e entrega
- [x] 9.1 Campanha e artes (LANCAMENTO)
- [!] 9.2 Aprovação das peças (HUMANO, revisão final)
- [x] 9.3 Relatório de QA (ORQ)
- [x] 9.4 Commits por fase e PR (ORQ)

## Decisões do usuário (2026-12-08)
- Identidade: seguir paraquett-site. Convidado: genérico. Exportações: botões no app.
- Aprovações (saúde, sumário, texto, amostra, roteiro, peças): o time segue e marca pontos sensíveis; usuário revisa tudo no fim, antes de publicar.

## Registro
- 2026-12-08: time iniciado com INFRA, FERRAMENTAS e EDITORIAL em paralelo.
- 2026-12-08: DESIGN iniciado (extração da marca do paraquett-site).
- 2026-12-08: Fase 1 concluída (8/8 testes) e commitada na branch feat/plano-completo.
- 2026-12-08: marca extraída (vermelho #c8102e, amarelo #ffc928, Baloo 2 + Montserrat). Logo smiley m27 precisa confirmação do colégio. MARCA aplicando no app.
- 2026-12-08: revisão das 21 páginas aplicada ao seed (44 correções; 53 afirmações, 15 de saúde). REDATOR e PODCAST iniciados.
- 2026-12-08: marca aplicada (9/9 testes); seed de 30 páginas aplicado; pandoc/tectonic/epubcheck instalados; EXPORT iniciado. Audiobook bloqueado (licença + disco). Cache pip de 3,4 GB removido.
- 2026-12-08: EXPORT concluído (epubcheck 0 erros, 15/15 testes); podcast gerado. AUDIO (Kokoro) e LANCAMENTO iniciados.
- 2026-12-08: LANCAMENTO concluído (5 artes + textos + checklist).
- 2026-12-08: audiobook M4B 25min05s concluído; relatório de QA em editorial/RELATORIO-QA.md; PR aberto. Restam apenas itens [!] de revisão humana.
