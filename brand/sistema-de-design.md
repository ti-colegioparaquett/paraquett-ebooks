# Sistema de design · Colégio Paraquett

Fonte oficial: repositório `ti-colegioparaquett/paraquett-site`, commit `7eb8e11` (07/12/2026). O README do site diz que ele tem "a mesma identidade visual da landing de matrícula (`paraquett-matricula`)" e que as cores ficam em `assets/site.css`, no `:root`.

Referências no formato `arquivo:linha` apontam para esse commit. Os valores para máquina estão em `brand/tokens.json`.

## 1. Cores

Definidas em `assets/site.css:5-7`.

| Token | Hex | Papel | Origem |
|---|---|---|---|
| `--red` | `#c8102e` | Primária: títulos destacados, kicker, ícones, botão vermelho, `theme-color` | site.css:6, index.html:11 |
| `--red-dark` | `#8f0b20` | Fundo dos heróis (`.vivo`), hover do botão vermelho | site.css:6, 77, 84 |
| `--red-deep` | `#5e0614` | Fim do degradê do rodapé e da sombra sobre fotos | site.css:6, 133, 265 |
| `--yellow` | `#ffc928` | Secundária/destaque: botão principal, selos, faixa rolante, realce em fundo escuro, foco | site.css:6, 31, 33, 76 |
| `--ink` | `#1b1c20` | Texto principal e fundo escuro (`.chamada`, `.em-breve`) | site.css:6, 16, 257 |
| `--muted` | `#5d616b` | Texto secundário (intro, legendas) | site.css:6, 26 |
| `--gray` | `#efeff1` | Fundo alternativo de seções (`.cinza`) e caixas | site.css:7, 29 |
| `--line` | `#e2e3e6` | Linhas e bordas de cartões | site.css:7, 145 |
| `--wa` / `--wa-dark` | `#1fa855` / `#178a45` | Só botões de WhatsApp | site.css:7, 75 |
| fundo | `#ffffff` | Fundo da página | site.css:16 |
| texto longo | `#3c3f46` | Parágrafos de texto corrido (`.texto p`) | site.css:216 |
| apoio | `#ffb800` | Hover do amarelo | site.css:62, 76 |
| apoio | `#e3173a`, `#b30f2a` | Manchas animadas do fundo vermelho | site.css:87, 90 |
| apoio | `#fff3f5` | Hover de item de submenu | site.css:60 |
| apoio | `#fff7dc`, `#8a6200`, `#f2d58a`, `#e8a900` | Aviso "em construção" | site.css:188-191 |

Degradês: vermelho `160deg, #c8102e → #8f0b20` (site.css:177, 211, 351); rodapé `160deg, #c8102e → #5e0614` (site.css:265); sombra sobre foto `rgba(94,6,20,0) 30% → rgba(94,6,20,.92) 75%` (site.css:133).

Regra de uso observada: em fundo claro, a palavra de destaque do título vai em vermelho (`.r`); em fundo vermelho ou escuro, vai em amarelo (`.y`) (site.css:25; index.html:64, 88).

## 2. Tipografia

| Papel | Família | Pesos carregados | Origem |
|---|---|---|---|
| Display (h2, `.tit`, números, citações) | **Baloo 2** | 700, 800 | site.css:8, 21; index.html:17 |
| Texto e interface (body, h1 do herói, botões) | **Montserrat** | 500, 600, 700, 800, 900 | site.css:9, 16, 101; index.html:17 |

- Carregamento: Google Fonts, `https://fonts.googleapis.com/css2?family=Baloo+2:wght@700;800&family=Montserrat:wght@500;600;700;800;900&display=swap` (index.html:15-17). O site não tem arquivos de fonte locais.
- Licença: as duas são SIL Open Font License 1.1 (Baloo 2, Ek Type; Montserrat, Julieta Ulanovsky e colaboradores). Podem ser baixadas, embutidas em PDF/EPUB e distribuídas com o e-book, desde que não sejam vendidas sozinhas.
- Para o estúdio funcionar offline, baixe os arquivos e sirva localmente, em vez de chamar o Google Fonts.

Escala (site.css):

| Elemento | Tamanho | Peso / estilo | Linha |
|---|---|---|---|
| body | 16px | 500, altura de linha 1.6 | 16 |
| h1 do herói | clamp(36px, 9vw, 72px) | 900, caixa alta, Montserrat | 101 |
| h1 de página interna | clamp(34px, 8vw, 64px) | 900, caixa alta | 116 |
| título de seção `.tit` | clamp(28px, 6.4vw, 44px) | Baloo 2 900→800, caixa alta, altura .92 | 21-24 |
| h3 de cartão | 16px a 24px | 900, caixa alta | 137, 150 |
| kicker | 12px | 800, caixa alta, espaçamento .14em, vermelho | 23 |
| lead | clamp(16px, 2.2vw, 19px), até 46ch | | 103 |
| intro | cor muted, até 62ch | | 26 |
| texto de apoio | 13 a 14px | | 151, 186 |

Títulos com `text-wrap: balance` e parágrafos com `text-wrap: pretty` (site.css:413-414).

## 3. Espaço, raios e sombras

- Container 1140px com 20px de margem lateral (site.css:19). Seções com 72px verticais, 56px no celular (site.css:28, 322). Intervalos recorrentes: 8, 10, 12, 14, 16, 22, 28, 32px.
- Raios: 999px para pílulas (botões, selos, chips; site.css:72, 100); 10px (pequenos); 12px (campos; 231); 16px (ícone, FAQ; 148, 365); 20px (mosaico, caixas; 159, 240); 22px (cartões; 145); 24px (segmentos, formulário; 131, 225); 28px (blocos de destaque; 166, 351).
- Sombras: sempre grandes, suaves e deslocadas para baixo, com spread negativo. Ex.: cartão em hover `0 26px 50px -30px rgba(143,11,32,.5)` (147); formulário `0 30px 70px -36px rgba(0,0,0,.45)` (225); foto `0 24px 50px -20px rgba(0,0,0,.6)` (106); botão amarelo `0 10px 24px -12px rgba(232,170,0,.9)` (76).

## 4. Componentes

- **Botões** (site.css:72-81): pílula, altura mínima 54px, 14×26px de padding, Montserrat 800 15px em caixa alta, espaçamento .03em, encolhe para `scale(.97)` ao clicar. Variantes: amarelo com texto ink (principal), vermelho com texto branco, contorno 2px na cor do texto e WhatsApp verde. O botão principal tem um brilho diagonal que passa a cada 3,2s (`.brilho`).
- **Cartões** (site.css:145-151): fundo branco, borda 1,5px `--line`, raio 22px; no hover sobem 6px e a borda fica vermelha. Ícone em quadrado vermelho de 52px, raio 16px.
- **Kicker + título**: rótulo pequeno vermelho em caixa alta acima de um título grande em caixa alta com uma palavra destacada.
- **Listas com check**: círculo vermelho de 22px com check branco (site.css:157, 203).
- **Selo/carimbo**: bloco amarelo levemente girado (−4°) com número grande em Baloo 2 (site.css:110-111, 161-162).
- **Faixa rolante** (`.ticker`): faixa amarela girada −1,5°, texto 900 em caixa alta separado pelo smiley (site.css:123-127).
- **Campos**: borda 1,5px `#cfd1d6`, raio 12px; no foco a borda fica vermelha com halo `rgba(200,16,46,.18)` (site.css:231, 234).
- **Fundo vivo**: vermelho escuro com manchas radiais animadas e padrão de smileys a 7% de opacidade (site.css:84-94).

## 5. Ícones

SVG em linha, desenhados à mão no HTML (sem biblioteca): caixa 24×24, `stroke="currentColor"`, `stroke-width` 2 (2,6 nas setas), pontas e junções arredondadas, sem preenchimento (index.html:93, 114-119). Ícones de marca (WhatsApp, Instagram, TikTok, Facebook) são preenchidos (index.html:67, 192-194). Nos cartões, os traços se "desenham" ao aparecer (site.css:42-43).

## 6. Logo

- O site não tem logo vetorial nem brasão. A marca usada em todo o site é um **smiley amarelo** (`img/m27-smiley.png`, 160×160 PNG com transparência) ao lado do nome "COLÉGIO PARAQUETT" em Montserrat 900, 14px, caixa alta, em duas linhas (index.html:32-35; site.css:49-50). O mesmo arquivo é declarado como `logo` no schema.org (index.html:25).
- Cópias em `brand/logos/`: `m27-smiley.png`, `icon-192.png`, `apple-touch-icon.png` (180px, fundo branco), `favicon-32.png`, `favicon-16.png`, `favicon.ico` (index.html:20-23).
- Atenção: o prefixo `m27` e o comentário de site.css:3 ("mesma identidade da landing de matrícula: vermelho, amarelo, smiley") indicam que o smiley nasceu na campanha Matrícula 2027. O desenho é o smiley genérico de domínio público, não um símbolo exclusivo. Antes de imprimir em capa, confirme com o colégio se esta é a marca institucional definitiva e se existe versão vetorial (SVG). Até lá, use o PNG só em tamanhos até ~160px.

## 7. Imagens

Fotos reais de alunos e da escola (`img/m27-*.jpg`), com recorte retrato 3:4 ou 4:5, cantos de 20 a 26px, às vezes com borda branca de 3 a 4px e sombra, sobrepostas e flutuando (site.css:105-109, 159, 198). Sobre a foto, o texto fica em branco com degradê vinho embaixo (site.css:133). As fotos com alunos não foram copiadas: são da comunidade escolar e exigem autorização de uso de imagem para cada nova publicação.

## 8. Tom de voz

Direto, caloroso e concreto. Frases curtas, primeira pessoa do plural informal ("com a gente"), fatos verificáveis no lugar de adjetivos.

- "Muitos dos nossos professores estão com a gente há anos e conhecem cada aluno pelo nome." (index.html:65)
- "A casa era conhecida no bairro por receber todo mundo bem. Em 1996, ela virou escola." (colegio/index.html:73)
- "O colégio não oferece Ensino Médio." (matricula-2027/index.html:181): diz o que não faz, sem rodeio.
- Títulos curtos em caixa alta com uma palavra realçada: "Por que o **Paraquett**", "Desde 1996 na **Travessa Peixoto**".
- Valores: Excelência, Integridade, Inclusão, Criatividade (index.html:132-135; colegio/index.html:113).
- Missão: "Educar e inspirar mentes jovens, preparando-as para enfrentar com confiança os desafios de um mundo em constante evolução." (colegio/index.html:111)

## 9. Movimento

- Curva padrão `cubic-bezier(.2,.7,.2,1)` (site.css:10).
- Entrada ao rolar: opacidade 0 + desfoque de 8px + deslocamento de 36px até o lugar, em 800ms, com atraso de 110ms entre itens (site.css:36-41; site.js:40).
- Microinterações de 150 a 250ms (botões, menu, cartões; site.css:53, 72, 145). Números contam em 1100ms (site.js:30).
- Ambientes contínuos: fotos flutuando (6s), manchas de fundo (16 a 26s), faixa rolante (32s), brilho no botão (3,2s).
- `prefers-reduced-motion: reduce` desliga todas as animações e transições e mostra tudo pronto (site.css:328-333; site.js:6, 38).
- No e-book: use só a entrada suave (800ms) e as microinterações. As animações contínuas não servem para leitura longa. A edição impressa e o PDF ficam estáticos.

## 10. Contraste (WCAG 2.x AA)

AA exige 4,5:1 para texto normal e 3:1 para texto grande (a partir de 24px, ou de 18,66px em negrito) e para componentes de interface.

| Texto sobre fundo | Razão | Texto normal | Texto grande |
|---|---|---|---|
| ink `#1b1c20` / branco | 17,02 | passa | passa |
| texto longo `#3c3f46` / branco | 10,54 | passa | passa |
| muted `#5d616b` / branco | 6,20 | passa | passa |
| muted / cinza `#efeff1` | 5,40 | passa | passa |
| vermelho `#c8102e` / branco (e branco / vermelho) | 5,88 | passa | passa |
| vermelho / cinza | 5,12 | passa | passa |
| branco / red-dark `#8f0b20` | 9,39 | passa | passa |
| branco / red-deep `#5e0614` | 13,89 | passa | passa |
| ink / amarelo `#ffc928` | 11,06 | passa | passa |
| amarelo / red-dark | 6,10 | passa | passa |
| amarelo / ink | 11,06 | passa | passa |
| `#d3d5da` / ink | 11,59 | passa | passa |
| aviso `#8a6200` / `#fff7dc` | 5,12 | passa | passa |
| **amarelo / vermelho `#c8102e`** | 3,82 | **falha** | passa |
| **vermelho / amarelo** (`.indique .pct`) | 3,82 | **falha** | passa |
| **branco / WhatsApp `#1fa855`** | 3,09 | **falha** | passa |
| **branco / `#178a45`** | 4,41 | **falha** (por pouco) | passa |
| **amarelo / branco** | 1,54 | **falha** | **falha** |
| **vermelho / ink** | 2,89 | **falha** | **falha** |

Problemas e regras para o e-book:

1. Amarelo nunca vira texto ou traço sobre branco ou papel claro. O anel de foco amarelo do site (site.css:33) tem só 1,54:1 sobre branco e não atinge 3:1. No app, use foco ink ou vermelho em fundo claro e amarelo só em fundo escuro.
2. Amarelo sobre o vermelho `#c8102e`, ou vermelho sobre amarelo, só em texto grande (≥ 24px, ou ≥ 18,66px em negrito). Para texto menor em realce amarelo, use o fundo `#8f0b20` (6,10:1).
3. Vermelho sobre ink não funciona. Em fundo escuro, o realce é amarelo.
4. Botão branco sobre verde do WhatsApp só passa como texto grande. O e-book não precisa desse botão. Se precisar, use texto 18,66px em negrito ou um verde mais escuro.
5. As bordas dos campos (`#cfd1d6`, 1,53:1) e as linhas (`#e2e3e6`, 1,28:1) não atingem 3:1. Isso vale só para bordas que são a única pista de um controle. Nos formulários do estúdio, use uma borda de pelo menos `#8a8d96` ou mantenha um rótulo visível e o foco claro.

## 11. Leitura longa (adaptação para o e-book)

O site foi feito para chamadas curtas. Para páginas de leitura, mantendo a identidade:

- Corpo em Montserrat 500, de 17 a 18px, altura de linha 1,6 a 1,7, cor `#3c3f46`, linhas de até ~66 caracteres.
- Títulos de capítulo em Baloo 2 800, com palavra de destaque em vermelho. Caixa alta só em títulos curtos. Kicker vermelho acima do título.
- Capa: fundo `#8f0b20` ou degradê vermelho, título branco com realce amarelo e smiley pequeno junto do nome do colégio.
- Papel branco (`#ffffff`); `#efeff1` só para boxes e quadros de destaque.
