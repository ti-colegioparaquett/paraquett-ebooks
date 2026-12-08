#!/bin/sh
# Gera os SVGs e renderiza os PNGs com rsvg-convert, usando só as fontes OFL
# do projeto (output/export/fonts), sem instalar nada no sistema.
set -e
AQUI="$(cd "$(dirname "$0")" && pwd)"
RAIZ="$(cd "$AQUI/../.." && pwd)"
TMP="$(mktemp -d)"
trap 'rm -rf "$TMP"' EXIT

# Os TTF estáticos trazem nomes de família antigos ("Montserrat ExtraBold"...).
# As regras abaixo os reúnem em "Montserrat" e "Baloo 2", com o peso certo.
regra() { printf '<match target="scan"><test name="family"><string>%s</string></test><edit name="family" mode="assign" binding="same"><string>%s</string></edit></match>\n' "$1" "$2"; }
{
  echo '<?xml version="1.0"?><!DOCTYPE fontconfig SYSTEM "fonts.dtd"><fontconfig>'
  echo "<dir>$RAIZ/output/export/fonts</dir>"
  echo '<include ignore_missing="yes">/opt/homebrew/etc/fonts/fonts.conf</include>'
  echo "<cachedir>$TMP/cache</cachedir>"
  regra "Montserrat Medium" Montserrat
  regra "Montserrat SemiBold" Montserrat
  regra "Montserrat ExtraBold" Montserrat
  regra "Baloo 2 ExtraBold" "Baloo 2"
  echo '</fontconfig>'
} > "$TMP/fonts.conf"
export FONTCONFIG_FILE="$TMP/fonts.conf" PANGOCAIRO_BACKEND=fc

python3 "$AQUI/gerar_artes.py"
for svg in "$AQUI"/artes/*.svg; do
  rsvg-convert "$svg" -o "${svg%.svg}.png"
done
ls -lh "$AQUI"/artes/*.png
