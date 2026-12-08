# Identidade editorial

O e-book segue a identidade oficial do site do colégio, repositório `ti-colegioparaquett/paraquett-site` (commit `7eb8e11`, `assets/site.css` e `index.html`). O detalhamento, com a linha de origem de cada valor, está em `brand/sistema-de-design.md`. Os tokens para o app estão em `brand/tokens.json`. Esta versão substitui a proposta provisória (verde `#174a42`, terracota, Georgia).

A ferramenta funciona em modo Operate e a leitura em modo Read.

- **Cores:** vermelho `#c8102e` como primária, amarelo `#ffc928` como destaque, ink `#1b1c20` para texto, papel branco `#ffffff` e cinza `#efeff1` para boxes. Fundos fortes em `#8f0b20` e degradê até `#5e0614` (site.css:5-7, 265). Em fundo claro, o destaque é vermelho; em fundo escuro ou vermelho, é amarelo.
- **Tipografia:** títulos em Baloo 2 (700/800) e texto e interface em Montserrat (500 a 900), ambas com licença SIL OFL 1.1 (index.html:17; site.css:8-9). No e-book, o corpo usa 17 a 18px, altura de linha de 1,6 a 1,7 e cor `#3c3f46`.
- **Forma:** botões em pílula, cartões com raio de 22 a 24px, sombras suaves e longas, ícones de linha com traço 2 e kicker vermelho em caixa alta acima de títulos com uma palavra realçada.
- **Logo:** smiley amarelo com "COLÉGIO PARAQUETT" em Montserrat 900, em caixa alta (`brand/logos/m27-smiley.png`). O site não tem versão vetorial. Confirme com o colégio se é a marca institucional definitiva antes de usar em capa impressa.
- **Movimento:** curva `cubic-bezier(.2,.7,.2,1)`, entrada de 800ms com desfoque e deslocamento, e microinterações de 150 a 250ms. O app respeita `prefers-reduced-motion`. A edição impressa é estática. Som opcional, sem reprodução automática.
- **Tom de voz:** direto, caloroso e concreto, com frases curtas, "a gente" e fatos no lugar de adjetivos.
- **Acessibilidade:** amarelo nunca aparece como texto ou foco sobre fundo claro (1,54:1). Amarelo sobre vermelho só em texto grande (3,82:1). A tabela completa está em `brand/sistema-de-design.md` §10.
- **Layout do estúdio:** navegação lateral, formulários agrupados e prévia da página sempre visível.
