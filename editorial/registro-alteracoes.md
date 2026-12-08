# Registro de alterações — revisão das 21 páginas

Comparação feita entre `public/sources/primeiro-guia.pdf` (lido página a página como referência visual), `public/sources/primeiro-guia.txt` e `src/seed.json`.

**Diagnóstico geral.** `src/seed.json` é a mesma extração do `.txt`, só que com o recuo da primeira linha de cada página removido. O texto do original não tem erros de ortografia nem de acentuação, e as palavras com hífen (“quebra-cabeça”, “e-book”, “Lembre-se”, “Use-os”) já estão corretas. Os problemas vêm todos da extração: quebras de linha no meio da frase, recuos e espaços para alinhar colunas, tabelas desmontadas, marcadores de lista e caixas de seleção que se perderam, rótulos de ilustração e rodapés misturados ao texto, letras espaçadas na capa e um caractere de uso privado.

Nenhuma ideia foi reescrita. O único texto de ligação novo está no item 19 (linearização da tabela de frases, só no seed) e nos títulos das páginas de continuação (item 35). Os dois estão marcados para aprovação.

## Alterações globais

| # | Páginas | Antes | Depois |
|---|---|---|---|
| G1 | 2–20 | Rodapé `COLÉGIO PARAQUETT  N` no fim de cada página | Removido do corpo do texto (faz parte do layout, não do conteúdo) |
| G2 | todas | Quebras de linha fixas no meio das frases (ex.: “recebe só um "hum" como / resposta”) | Parágrafos contínuos, separados por linha em branco |
| G3 | todas | Recuos e sequências de espaços usados para alinhar colunas | Removidos |
| G4 | todas | Aspas retas `"…"` | Aspas tipográficas `“…”` |
| G5 | 4, 6, 8, 10, 12, 15, 17, 18, 20 | Títulos de capítulo em caixa alta, com o número separado (`01 POR QUE MEU FILHO SE ISOLA NO QUARTO?`) | Caixa normal com o número: manuscrito `01. Por que meu filho se isola no quarto?`; seed `01 — Por que meu filho se isola no quarto?` |
| G6 | 5, 11, 12–16, 18, 21 | Intertítulos em caixa alta (`AS CAUSAS MAIS COMUNS`, `DENTRO DE CASA`, `ONDE BUSCAR APOIO`…) | Caixa normal (`As causas mais comuns`, `Dentro de casa`, `Onde buscar apoio`…) |
| G7 | 5, 8, 11, 18, 19, 20, 21 | Marcadores e caixas de seleção (ícones) não extraídos; itens de lista partidos em duas linhas | Lista com marcador (`-` ou `- [ ]` no manuscrito, `•` no seed), um item por linha |
| G8 | 8, 20, 21 | Itens de checklist/lista sem pontuação final | Ponto final em todos os itens, como nas listas das páginas 5, 11 e 19 |
| G9 | seed | A primeira linha de cada página era lixo de extração (`9`, `FASE`, `zz`, `188`, `CANTINHO DO CELULAR`, `MINHA SEMANA`), e o app usa a primeira linha não vazia como título da página | Em todas as páginas, a primeira linha agora é o título real |

## Alterações por página

| # | Página | Antes | Depois |
|---|---|---|---|
| 1 | 1 | `G U I A P R ÁT I C O PA R A PA I S` (letras espaçadas) | `Guia prático para pais` |
| 2 | 1 | `MEU FILHO SÓ FICA` / `NO QUARTO` (duas linhas recuadas) | `Meu filho só fica no quarto` |
| 3 | 1 | Subtítulo partido e recuado: `…tirar o foco do celular e` / `reaproximar a família, sem brigas.` | Uma frase contínua |
| 4 | 1 | Selos em duas colunas na mesma linha: `15 dicas práticas         Frases prontas` | Lista com 4 itens |
| 5 | 1 | Assinatura do logotipo ausente na extração | `Colégio Paraquett` (visível no logotipo do PDF) |
| 6 | 2 | Caixa de destaque recuada dentro do texto | Destaque/citação separada (`>` no manuscrito) |
| 7 | 3 | Sumário alinhado com espaços: `04   Como conversar sem brigar                     10` | Tabela Nº, Capítulo, Página (manuscrito); `04. Como conversar sem brigar (página 10)` (seed) |
| 8 | 4 | Primeira linha `9` seguida do caractere de uso privado U+E09D (vem da ilustração) | Removido |
| 9 | 6 | Rótulos da ilustração `FASE` / `ALERTA` no topo do texto | Removidos |
| 10 | 6 | Tabela desmontada, com células partidas (`Notas e frequência` / `estáveis`) | Tabela de 3 colunas (manuscrito); no seed, um bloco por item: “Escola / Geralmente é fase: … / Merece atenção: …” |
| 11 | 7 | Mesma tabela, continuação (`Oscila, mas também ri e se` / `diverte`) | Tabela completa (manuscrito); blocos por item (seed). A legenda “Continuação da tabela” fica no manuscrito; no seed vira o título “É fase ou é sinal de alerta? (continuação)” |
| 12 | 8 | Rótulo da ilustração `CANTINHO DO CELULAR` como primeira linha | Removido |
| 13 | 8 | Item partido: `Não uso o celular na primeira meia hora depois de chegar em` / `casa` | Um item só |
| 14 | 9 | Frase de destaque `"Eu também exagero no celular. Vamos melhorar juntos?"` sem marcação | Em negrito, com aspas tipográficas (manuscrito) |
| 15 | 10 | Cabeçalho partido: `Frases que fecham a` / `porta` | `Frases que fecham a porta` |
| 16 | 10 | Pares de frases com células partidas (`"Você só vive nesse` / `celular!"`) | Tabela de 2 colunas (manuscrito) |
| 17 | 11 | Destaque “Experimente hoje” recuado | Destaque/citação separada |
| 18 | 12 | Título partido: `15 DICAS PARA ATRAIR A ATENÇÃO DO SEU` / `FILHO`, com `05` sozinho na linha anterior | `05. 15 dicas para atrair a atenção do seu filho` |
| 19 | 10 (seed) | Tabela de duas colunas, que não funciona como texto corrido nem na leitura em voz alta | `• Em vez de “…”, experimente “…”`. Texto de ligação novo, **aprovar** |
| 20 | 12–14 | Número da dica separado do título por espaços (`1   Entre no mundo dele primeiro.`) e descrição recuada | Lista numerada contínua de 1 a 15: título da dica em negrito e descrição logo abaixo |
| 21 | 13 | Item 4 com recuo diferente dos demais (`4   Dê…` / `    Cuidar…`) | Mesmo padrão das outras dicas |
| 22 | 15 | Artefatos `zz` e `COMBINADOS` (ilustração) no topo | Removidos |
| 23 | 15 | Destaque SBP recuado e partido em 4 linhas | Destaque/citação contínua; negritos do PDF mantidos (manuscrito) |
| 24 | 15–16 | Passos 1–6 de “Como criar os combinados” divididos entre duas páginas | Numeração contínua mantida (1–3 na p. 15, 4–6 na p. 16) |
| 25 | 16 | Tabela “Combinado / Vale para” com células partidas (`Celular fora do quarto na hora de dormir,` / `carregando na sala`) | Tabela de 2 colunas (manuscrito); `• combinado: quem` (seed) |
| 26 | 17 | Rótulo da ilustração `MINHA SEMANA` com os dígitos `1 2 3 4 5 6 7` | Removido |
| 27 | 17 | Tabela de 7 dias com células partidas (`Observar sem` / `criticar`, `Entrar no mundo` / `dele`) | Tabela Dia, Desafio, Exemplo (manuscrito); `Dia 1 — Observar sem criticar: …` (seed) |
| 28 | 18 | Artefato `188` (ilustração) como primeira linha | Removido (o número 188 continua no texto da p. 19, no item do CVV) |
| 29 | 18 | `PROCURE AJUDA IMEDIATAMENTE SE SEU FILHO:` em caixa alta, com itens partidos (`…ameaçado ou chantageado` / `pela internet`) | `Procure ajuda imediatamente se seu filho:` seguido de lista com um item por linha |
| 30 | 19 | Primeiro item com recuo diferente (`   UBS e CAPSi…`) | Mesmo padrão dos outros itens |
| 31 | 19 | Aviso partido: `…não substitui a avaliação de um profissional` / `de saúde.` | Linha única (itálico no manuscrito) |
| 32 | 20 | Fontes partidas em 4 linhas | Parágrafo contínuo; travessão “–” do original mantido |
| 33 | 20 | Frase de fechamento partida: `…precisa muito` / `de você.` | Frase inteira em destaque, com “Mesmo quando parece que não…” em parágrafo próprio (como no PDF) |
| 34 | 21 | `FAMÍLIA E ESCOLA,` / `JUNTAS PELO SEU FILHO` e parágrafo recuado e partido | `Família e escola, juntas pelo seu filho` e parágrafo contínuo; `UMA PUBLICAÇÃO DO COLÉGIO PARAQUETT` → `Uma publicação do Colégio Paraquett` |
| 35 | 9, 13, 14, 16, 19 (seed) | Páginas de continuação sem título próprio | Títulos: “Comece por você (continuação)”, “15 dicas: dentro e fora de casa”, “15 dicas: fora de casa e no dia a dia”, “Combinados de celular em família (continuação)”, “Onde buscar apoio (continuação)”. Títulos novos, **aprovar** |

**Total:** 9 alterações globais e 35 por página, **44 registros**.

## Pontos observados e não alterados (decisão editorial pendente)

Estes trechos foram mantidos como estão para não mexer na voz nem no conteúdo:

1. **p. 12–13: “Deixe ele escolher”** (duas ocorrências). É coloquial; pela norma culta seria “Deixe-o escolher”. Mantido pelo tom próximo do leitor.
2. **p. 8: “vou responder a sua tia”.** A crase antes de pronome possessivo é facultativa (“à sua tia”). Mantido.
3. **p. 17: “Atividade juntos”.** A concordância é coloquial; “Atividade em conjunto” seria a forma mais formal. Mantido.
4. **p. 15 × p. 16: inconsistência de conteúdo.** A p. 15 diz “não passe de 2 horas **por dia**”, e a tabela da p. 16 diz “Até 2 horas de lazer nas telas **nos dias de aula**”. Precisa ser harmonizado depois da validação da recomendação da SBP (veja `registro-afirmacoes.md`).
5. **p. 20: título do documento da SBP.** O texto traz “#Menos Telas #Mais Saúde – Atualização 2024”. A grafia (com ou sem espaço depois de `#`) e o ano precisam ser conferidos no documento original antes de publicar.
6. **p. 1: “sem brigas” no subtítulo da capa.** Pode ser lido como promessa de resultado, que o PRODUCT.md pede para evitar. Sugestão para avaliação: “com menos brigas”. Não alterado.
7. **p. 3: números de página do sumário.** Valem para o PDF de 21 páginas. Se a paginação mudar (edição de 30 páginas), o sumário precisa ser atualizado.
