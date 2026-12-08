# Plano de execução — quadro do orquestrador

Legenda: [ ] pendente · [~] em andamento · [x] concluído · [!] bloqueado (aguarda decisão humana)
Responsáveis: ORQ (orquestrador) · INFRA · DESIGN · FERRAMENTAS · EDITORIAL · EXPORT · AUDIO · PODCAST · LANCAMENTO · HUMANO

## Fase 1 — Base técnica (INFRA)
- [~] 1.1 Porta única em package.json, README e testes
- [~] 1.2 Playwright com baseURL + webServer
- [~] 1.3 Testes de audiobook, podcast e divulgação
- [~] 1.4 Verificar/corrigir importação de projeto JSON
- [~] 1.5 Persistir jobs de audiobook em disco
- [~] 1.6 package.json e README atualizados

## Fase 2 — Ferramentas (FERRAMENTAS)
- [~] 2.1 pandoc
- [~] 2.2 motor de PDF (tectonic) + epubcheck
- [~] 2.3 ebook2audiobook: setup + primeira instalação
- [~] 2.4 Levantar licença do modelo de voz (aprovação: HUMANO)

## Fase 3 — Revisão das 21 páginas
- [~] 3.1 Correção da extração (EDITORIAL)
- [~] 3.2 Registro de fontes e afirmações (EDITORIAL)
- [ ] 3.3 Validação das recomendações de saúde (HUMANO)
- [ ] 3.4 Atualizar seed.json com texto revisado (ORQ)

## Fase 4 — Edição de 30 páginas
- [~] 4.1 Proposta de sumário (EDITORIAL)
- [ ] 4.2 Aprovação do sumário (HUMANO)
- [ ] 4.3 Redação das 9 páginas novas (EDITORIAL)
- [ ] 4.4 Aprovação do texto final (HUMANO)

## Fase 5 — Identidade visual
- [~] 5.1 Extrair identidade do repo ti-colegioparaquett/paraquett-site (DESIGN) — decisão do usuário
- [ ] 5.2 Tokens, capa e páginas internas
- [ ] 5.3 Contraste, mobile, capturas

## Fase 6 — Exportações (EXPORT)
- [ ] 6.1 Manuscrito canônico Markdown
- [ ] 6.2 HTML, EPUB, DOCX, PDF
- [ ] 6.3 epubcheck + inspeção do PDF
- [x] 6.4 Decisão: botões no app via servidor local do Vite

## Fase 7 — Audiobook (AUDIO)
- [ ] 7.1 Narração por capítulo
- [ ] 7.2 Amostra
- [ ] 7.3 Aprovação da amostra (HUMANO)
- [ ] 7.4 Livro completo M4B

## Fase 8 — Podcast (PODCAST)
- [x] 8.1 Decisão: "Convidado(a)" genérico, sem nome
- [ ] 8.2 Roteiro de ~12 min com mapa de fontes
- [ ] 8.3 Aprovação do roteiro (HUMANO)
- [ ] 8.4 Áudio com duas vozes locais
- [ ] 8.5 Notas e transcrição

## Fase 9 — Divulgação e entrega
- [ ] 9.1 Campanha e artes (LANCAMENTO)
- [ ] 9.2 Aprovação das peças (HUMANO)
- [ ] 9.3 Relatório de QA (ORQ)
- [ ] 9.4 Commits por fase e PR (ORQ)

## Decisões do usuário (2026-12-08)
- Identidade: seguir paraquett-site. Convidado: genérico. Exportações: botões no app.
- Aprovações (saúde, sumário, texto, amostra, roteiro, peças): o time segue e marca pontos sensíveis; usuário revisa tudo no fim, antes de publicar.

## Registro
- 2026-12-08: time iniciado com INFRA, FERRAMENTAS e EDITORIAL em paralelo.
- 2026-12-08: DESIGN iniciado (extração da marca do paraquett-site).
