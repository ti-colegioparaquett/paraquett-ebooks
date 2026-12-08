# Alterações da narração em relação ao manuscrito

Fonte: `editorial/manuscrito-30.md` (edição de 30 páginas). Roteiro legível: `roteiro-narracao.md`. Texto de síntese gerado por `node editorial/audiobook/gerar-narracao.mjs` → `cap-*.txt`, `narracao-completa.txt`, `capitulos.json`. O manuscrito não foi alterado.

## Marcadores omitidos (pendências do manuscrito — não narrados)

| Página | Marcador omitido | Como ficou na narração |
|---|---|---|
| 23 | `[validar com profissional ou com a orientação da escola: o que a família deve fazer na hora e onde denunciar]` | Omitido. Fica só “procure ajuda imediatamente: ouça o capítulo oito”. Quando a orientação for validada, acrescentar a frase ao capítulo 6 e regenerar. |
| 28 | `[confirmar com a secretaria: canal de atendimento]` | Omitido. Narração diz que há um espaço no guia impresso para anotar os contatos da escola. |
| 28 | `[confirmar com o colégio: setor responsável pelo acompanhamento do aluno]` | Idem. |

Também não são narrados os comentários HTML de revisão (incluindo as duas notas “VALIDAÇÃO PROFISSIONAL OBRIGATÓRIA” das páginas 22 e 23). **O conteúdo dessas páginas foi narrado como está; a validação profissional continua pendente e vale também para o áudio.**

## Estrutura

- O audiolivro tem 12 faixas de capítulo: abertura (capa, “Para começar” e sumário falado), capítulos 1 a 9 e encerramento (contracapa). As páginas de continuação e as páginas novas entram no capítulo a que pertencem (ex.: páginas 12 e 13 no capítulo 4; 17 no 5; 19 a 23 no 6; 25 no 7; 27 e 28 no 8).
- Cada capítulo começa anunciando “Capítulo N.” e o título.
- Sumário (p. 3): a tabela virou uma frase com os nove capítulos, sem números de página.

## Elementos visuais convertidos

- **Tabelas** (p. 6–7, 10, 19, 24): convertidas em frases. Ex.: “Amizades. Geralmente é fase quando… Merece atenção quando…”; “No lugar de ‘…’, experimente: ‘…’”; “Sem celular na mesa… Vale para todos.”; “Dia um. Observar sem criticar…”.
- **Listas com marcadores e numeradas**: viraram frases ou “Um./Dois./Dica um.”.
- **Caixas de seleção** (p. 8, 22, 29): “No guia impresso, há um quadradinho para marcar cada item” (p. 8 e 29); na p. 22, os itens viraram uma frase.
- **Campos de preencher** (p. 12, 17, 20, 25, 28): descritos — “No guia impresso, há um espaço para vocês anotarem/escreverem…”. O modelo da p. 20 foi descrito com todos os campos (o que combinamos; para quem vale; desde quando; o que acontece se não for cumprido; data de revisão; assinaturas ou desenhos).
- **Quadro de 4 semanas** (p. 25): descrito como quadro com espaço por semana para hábitos e momentos juntos.
- **Destaques, negrito, citações** e o rótulo “Continuação da tabela”: removidos (sem equivalente sonoro).
- **Capa** (p. 1): os selos “15 dicas práticas / Frases prontas / Combinados de celular / Plano de 7 dias” viraram uma frase (“Neste guia, você vai encontrar…”).

## Ajustes de texto para escuta

- **Referências a páginas** (“página 9”, “página 19”, “tabela da página 6”, “capítulo 08, na página 26” etc.) foram trocadas por referências a capítulos ou passos (“do capítulo três”, “como no sexto passo dos combinados”, “ouça o capítulo oito”) ou removidas.
- “leia também o capítulo 8” → “ouça também o capítulo oito”; “veja o capítulo 08” → “ouça o capítulo oito”.
- “Este e-book traz orientações gerais…” → “Este audiolivro traz orientações gerais…”.
- Números de capítulos, dicas, dias e quantidades escritos por extenso (“dez minutos”, “duas horas”, “dica quinze”) para leitura estável.
- Telefones lidos dígito a dígito: 188 → “um, oito, oito”; 192 → “um, nove, dois” (precedidos de “número”).
- “#Menos Telas #Mais Saúde – Atualização 2024” → “Menos Telas, Mais Saúde, Atualização 2024”.
- “Uma publicação do Colégio Paraquett” repetida no fim do encerramento, junto com o título.
- Aspas tipográficas removidas no texto de síntese (o motor não as pronuncia; a entonação vem da pontuação).

## Pronúncias (só no texto de síntese — `pronuncias.json`)

| Grafia | Texto enviado ao motor |
|---|---|
| Paraquett | Paraquete (mesmo mapa de `editorial/podcast/project.json`) |
| cvv.org.br / sbp.com.br / gov.br/secom | cê vê vê ponto órg ponto bê érre / ésse bê pê ponto com ponto bê érre / gov ponto bê érre, barra, Sécom |
| Google Family Link / iPhone / Android | Gúgol Fémili Link / Aifone / Andróid |
| youtubers / bullying / hobbies / on-line / Checklist / pizza | iutúbers / búlin / róbis / onláine / Tchéquelist / pítsa |
| CAPSi / UBS / CVV / SUS / SAMU | Cápsi / u bê ésse / cê vê vê / Sus / Sâmu |
| 188 / 192 | um, oito, oito / um, nove, dois |

Resultado da conferência de pronúncia: ver `qa-audiobook.md`.
