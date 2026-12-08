#!/usr/bin/env python3
"""Gera as artes de divulgação (SVG) do guia e do podcast.

Uso: python3 editorial/divulgacao/gerar_artes.py  (depois rode render.sh)
As fontes são chamadas pelo nome ("Baloo 2", "Montserrat"); o PNG depende
de render.sh, que aponta o fontconfig para output/export/fonts (OFL).
"""
import base64
from pathlib import Path

AQUI = Path(__file__).resolve().parent
RAIZ = AQUI.parents[1]
SAIDA = AQUI / "artes"
SAIDA.mkdir(exist_ok=True)

RED, RED_DARK, RED_DEEP = "#c8102e", "#8f0b20", "#5e0614"
YELLOW, INK, WHITE = "#ffc928", "#1b1c20", "#ffffff"

LOGO = base64.b64encode((RAIZ / "brand/logos/m27-smiley.png").read_bytes()).decode()

BALOO = "font-family=\"'Baloo 2', Montserrat, sans-serif\""
MONT = "font-family=\"Montserrat, sans-serif\""


def esc(s):
    return s.replace("&", "&amp;").replace("<", "&lt;").replace(">", "&gt;")


def defs(deep=False):
    fim = RED_DEEP if deep else RED_DARK
    # 160deg em CSS ~ do canto superior esquerdo para o inferior direito
    return f"""<defs>
  <linearGradient id="bg" x1="0.33" y1="0" x2="0.67" y2="1">
    <stop offset="0" stop-color="{RED}"/><stop offset="1" stop-color="{fim}"/>
  </linearGradient>
  <image id="logo" width="160" height="160" href="data:image/png;base64,{LOGO}"/>
</defs>"""


def fundo(w, h, deep=False):
    # manchas suaves, como o "fundo vivo" do site (sem animação)
    return f"""<rect width="{w}" height="{h}" fill="url(#bg)"/>
<circle cx="{w*0.92:.0f}" cy="{h*0.08:.0f}" r="{w*0.38:.0f}" fill="#e3173a" opacity="0.35"/>
<circle cx="{w*0.05:.0f}" cy="{h*0.95:.0f}" r="{w*0.45:.0f}" fill="{RED_DEEP}" opacity="0.35"/>"""


def linhas(x, y, lh, partes, size, peso, fam=BALOO, anchor="start", ls="-0.01em"):
    """partes: lista de linhas; cada linha é lista de (texto, cor)."""
    out = []
    for i, linha in enumerate(partes):
        spans = "".join(f'<tspan fill="{c}">{esc(t)}</tspan>' for t, c in linha)
        out.append(
            f'<text x="{x}" y="{y + i*lh:.0f}" {fam} font-weight="{peso}" '
            f'font-size="{size}" letter-spacing="{ls}" text-anchor="{anchor}">{spans}</text>'
        )
    return "\n".join(out)


def pilula(x, y, texto, size, fundo_cor=YELLOW, cor=INK, padx=None, h=None, w=None, anchor="start"):
    padx = padx or size * 0.9
    h = h or size * 2.1
    w = w or len(texto) * size * 0.74 + 2 * padx  # estimativa para Montserrat 800 caixa alta
    rx = x - w / 2 if anchor == "middle" else x
    tx = x if anchor == "middle" else x + padx
    return (
        f'<rect x="{rx:.0f}" y="{y:.0f}" width="{w:.0f}" height="{h:.0f}" rx="{h/2:.0f}" fill="{fundo_cor}"/>'
        f'<text x="{tx:.0f}" y="{y + h/2 + size*0.36:.0f}" {MONT} font-weight="800" font-size="{size}" '
        f'letter-spacing="0.12em" fill="{cor}" text-anchor="{anchor}">{esc(texto)}</text>'
    )


def check(cx, cy, r):
    s = r / 11
    return (
        f'<circle cx="{cx}" cy="{cy}" r="{r}" fill="{RED}"/>'
        f'<polyline points="{cx-5*s:.1f},{cy:.1f} {cx-1.5*s:.1f},{cy+3.5*s:.1f} {cx+5*s:.1f},{cy-3.5*s:.1f}" '
        f'fill="none" stroke="{WHITE}" stroke-width="{2.6*s:.1f}" stroke-linecap="round" stroke-linejoin="round"/>'
    )


def marca(x, y, tam, size, cor=WHITE, anchor="start"):
    """Smiley (no máximo 160px) + COLÉGIO / PARAQUETT em duas linhas."""
    tam = min(tam, 160)
    escala = tam / 160
    tw = size * 6.3  # largura aproximada de "PARAQUETT" em 800
    total = tam + size * 0.6 + tw
    x0 = x - total / 2 if anchor == "middle" else x
    tx = x0 + tam + size * 0.6
    return (
        f'<use href="#logo" transform="translate({x0:.0f},{y:.0f}) scale({escala:.4f})"/>'
        f'<text x="{tx:.0f}" y="{y + tam/2 - size*0.12:.0f}" {MONT} font-weight="800" font-size="{size}" '
        f'letter-spacing="0.02em" fill="{cor}">COLÉGIO</text>'
        f'<text x="{tx:.0f}" y="{y + tam/2 + size*0.88:.0f}" {MONT} font-weight="800" font-size="{size}" '
        f'letter-spacing="0.02em" fill="{cor}">PARAQUETT</text>'
    )


def porta(x, y, w, h, sw):
    """Porta entreaberta com luz amarela saindo (forma, não texto)."""
    fresta = w * 0.16
    return f"""<g>
  <rect x="{x+w}" y="{y}" width="{fresta}" height="{h}" fill="{YELLOW}"/>
  <rect x="{x}" y="{y}" width="{w}" height="{h}" rx="{sw}" fill="{RED_DARK}" stroke="{WHITE}" stroke-width="{sw}"/>
  <rect x="{x+w*0.16}" y="{y+h*0.08}" width="{w*0.68}" height="{h*0.36}" rx="{sw*0.6}" fill="none" stroke="{WHITE}" stroke-width="{sw*0.6}" opacity="0.8"/>
  <rect x="{x+w*0.16}" y="{y+h*0.52}" width="{w*0.68}" height="{h*0.40}" rx="{sw*0.6}" fill="none" stroke="{WHITE}" stroke-width="{sw*0.6}" opacity="0.8"/>
  <circle cx="{x+w*0.82}" cy="{y+h*0.5}" r="{sw*1.1}" fill="{YELLOW}"/>
</g>"""


def svg(w, h, corpo, titulo, deep=False):
    return (
        f'<svg xmlns="http://www.w3.org/2000/svg" width="{w}" height="{h}" viewBox="0 0 {w} {h}">\n'
        f"<title>{esc(titulo)}</title>\n{defs(deep)}\n{fundo(w, h, deep)}\n{corpo}\n</svg>\n"
    )


TITULO = [[("MEU FILHO", WHITE)], [("SÓ FICA NO", WHITE)], [("QUARTO", YELLOW)]]
ITENS = ["15 dicas práticas", "Frases prontas", "Combinados de celular", "Plano de 7 dias"]


def cartao_itens(x, y, w, h, size, colunas=2, rx=28):
    out = [f'<rect x="{x}" y="{y}" width="{w}" height="{h}" rx="{rx}" fill="{WHITE}"/>']
    linhas_n = (len(ITENS) + colunas - 1) // colunas
    padx = size * 1.3
    lh = h / linhas_n
    r = size * 0.62
    for i, item in enumerate(ITENS):
        c, l = i % colunas, i // colunas
        cx = x + padx + c * (w * 0.56 - padx) + r
        cy = y + lh * l + lh / 2
        out.append(check(round(cx), round(cy), round(r)))
        out.append(
            f'<text x="{cx + r + size*0.55:.0f}" y="{cy + size*0.36:.0f}" {MONT} font-weight="700" '
            f'font-size="{size}" fill="{INK}">{esc(item)}</text>'
        )
    return "\n".join(out)


def post_feed():
    W, H = 1080, 1350
    c = [
        pilula(80, 96, "GUIA PRÁTICO PARA PAIS", 28),
        porta(850, 96, 124, 210, 8),
        linhas(80, 330, 124, TITULO, 142, 800),
        linhas(80, 700, 54, [
            [("Como atrair a atenção do seu filho,", WHITE)],
            [("tirar o foco do celular e", WHITE)],
            [("reaproximar a família.", WHITE)],
        ], 40, 600, fam=MONT, ls="0"),
        cartao_itens(80, 890, 920, 200, 29),
        marca(80, 1180, 96, 26),
        f'<text x="1000" y="1238" {MONT} font-weight="800" font-size="30" fill="{WHITE}" text-anchor="end">Link na bio</text>',
    ]
    return svg(W, H, "\n".join(c), "Meu filho só fica no quarto — post do feed")


def story():
    W, H = 1080, 1920
    c = [
        marca(80, 210, 110, 30),
        pilula(80, 400, "GUIA PRÁTICO PARA PAIS", 30),
        linhas(80, 640, 150, TITULO, 172, 800),
        porta(800, 990, 140, 230, 8),
        linhas(80, 1040, 56, [
            [("Como atrair a atenção", WHITE)],
            [("do seu filho, tirar o foco", WHITE)],
            [("do celular e reaproximar", WHITE)],
            [("a família.", WHITE)],
        ], 44, 600, fam=MONT, ls="0"),
        cartao_itens(80, 1290, 920, 200, 29),
        pilula(540, 1560, "GUIA COMPLETO NO LINK", 34, anchor="middle"),
    ]
    return svg(W, H, "\n".join(c), "Meu filho só fica no quarto — story")


def whatsapp():
    W, H = 1080, 1080
    c = [
        pilula(80, 80, "GUIA PRÁTICO PARA PAIS", 28),
        linhas(80, 300, 124, TITULO, 142, 800),
        porta(830, 90, 130, 216, 7),
        linhas(80, 660, 50, [
            [("Como atrair a atenção do seu filho, tirar o", WHITE)],
            [("foco do celular e reaproximar a família.", WHITE)],
        ], 36, 600, fam=MONT, ls="0"),
        cartao_itens(80, 760, 920, 170, 28),
        marca(80, 962, 80, 22),
    ]
    return svg(W, H, "\n".join(c), "Meu filho só fica no quarto — card para WhatsApp")


def email():
    W, H = 1200, 600
    c = [
        pilula(64, 48, "GUIA PRÁTICO PARA PAIS", 20),
        linhas(64, 186, 80, TITULO, 92, 800),
        linhas(64, 410, 36, [
            [("Como atrair a atenção do seu filho, tirar o foco", WHITE)],
            [("do celular e reaproximar a família.", WHITE)],
        ], 26, 600, fam=MONT, ls="0"),
        marca(64, 488, 64, 18),
        porta(860, 110, 190, 330, 10),
    ]
    return svg(W, H, "\n".join(c), "Meu filho só fica no quarto — banner de e-mail")


def balao(x, y, w, h, cor, cauda_esq=True):
    r = h * 0.32
    if cauda_esq:
        cauda = f"{x + w*0.18},{y+h-2} {x + w*0.08},{y + h*1.32} {x + w*0.40},{y+h-2}"
    else:
        cauda = f"{x + w*0.60},{y+h-2} {x + w*0.92},{y + h*1.32} {x + w*0.82},{y+h-2}"
    return (
        f'<rect x="{x}" y="{y}" width="{w}" height="{h}" rx="{r}" fill="{cor}"/>'
        f'<polygon points="{cauda}" fill="{cor}"/>'
    )


def podcast():
    W = H = 3000
    c = [
        balao(300, 330, 1150, 640, WHITE, True),
        "".join(f'<circle cx="{560 + i*315}" cy="650" r="70" fill="{RED}"/>' for i in range(3)),
        balao(1330, 700, 1300, 700, YELLOW, False),
        "".join(f'<circle cx="{1680 + i*300}" cy="1050" r="70" fill="{RED_DARK}"/>' for i in range(3)),
        pilula(1500, 1640, "PODCAST", 96, anchor="middle"),
        linhas(1500, 2250, 400, [[("CONVERSAS", WHITE)], [("PARAQUETT", YELLOW)]], 440, 800, anchor="middle"),
        f'<text x="1500" y="2810" {MONT} font-weight="600" font-size="88" fill="{WHITE}" text-anchor="middle">Família e escola, conversando</text>',
    ]
    return svg(W, H, "\n".join(c), "Conversas Paraquett — capa do podcast", deep=True)


ARTES = {
    "post-feed-1080x1350": post_feed,
    "story-1080x1920": story,
    "card-whatsapp-1080x1080": whatsapp,
    "banner-email-1200x600": email,
    "capa-podcast-3000x3000": podcast,
}

if __name__ == "__main__":
    for nome, fn in ARTES.items():
        (SAIDA / f"{nome}.svg").write_text(fn(), encoding="utf-8")
        print(nome)
