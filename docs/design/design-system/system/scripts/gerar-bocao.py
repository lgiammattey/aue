#!/usr/bin/env python3
"""
Gera a marca do Auê (o Bocão arrotando) em todos os formatos que o app serve.

A geometria do balão e da cara vive aqui. O nome "auê" sai da Bricolage
Grotesque 800 convertido em curvas, para não depender de fonte carregada.

Saídas:
  src/nucleo/marca/marcaCaminhos.ts         curvas usadas pelo componente <Marca />
  docs/design/design-system/assets/favicon/ e public/   ícones e og-image

Uso: npm run assets:marca   (precisa de fontTools, brotli, Pillow e do Chromium do Playwright)
"""
import json
import shutil
import subprocess
import tempfile
from pathlib import Path

from fontTools.pens.svgPathPen import SVGPathPen
from fontTools.pens.transformPen import TransformPen
from fontTools.ttLib import TTFont
from fontTools.varLib.instancer import instantiateVariableFont
from PIL import Image

AQUI = Path(__file__).resolve().parent
RAIZ = AQUI.parents[4]
SAIDA = RAIZ / 'docs/design/design-system/assets/favicon'
PUBLIC = RAIZ / 'public'

LARANJA, TINTA, CREME, FUNDO = '#ff5500', '#211a16', '#fff8ee', '#0a0b0e'

BALAO = ('M24 15Q49 8 88 11C107 12 121 23 121 42v23c0 20-10 31-29 34l-40 4-24 15'
         'c-3 2-6 0-6-4l2-15C12 96 7 86 7 71V40c0-14 6-22 17-25Z')
SOBRANCELHAS = 'M25 33l32 10-3 10-32-10ZM103 30L71 43l4 10 31-12Z'


def simbolo() -> str:
    return (f'<path fill="{LARANJA}" d="{BALAO}"/>'
            f'<path fill="{TINTA}" d="{SOBRANCELHAS}"/>'
            f'<circle fill="{TINTA}" cx="43" cy="58" r="5.5"/><circle fill="{TINTA}" cx="85" cy="57" r="5.5"/>'
            f'<ellipse cx="64" cy="81" rx="21" ry="17" transform="rotate(-14 64 81)" fill="{TINTA}"/>'
            f'<ellipse cx="66" cy="90" rx="11" ry="5" transform="rotate(-14 66 90)" fill="{LARANJA}"/>'
            f'<path fill="none" stroke="{TINTA}" stroke-width="5.5" stroke-linecap="round" d="M92 72l15-7M95 83h17M91 93l13 7"/>')


def simbolo_pequeno() -> str:
    """Para 16px: sem olhos nem riscos, traço grosso."""
    return (f'<path fill="{LARANJA}" d="{BALAO}"/>'
            f'<path fill="{TINTA}" d="M20 30l40 14-5 17-40-14ZM108 27L68 44l6 16 39-15Z"/>'
            f'<ellipse cx="65" cy="82" rx="28" ry="20" transform="rotate(-12 65 82)" fill="{TINTA}"/>')


def nome() -> tuple[str, float]:
    """Curvas de "auê" no mesmo sistema de coordenadas do símbolo, e a largura total."""
    fonte = TTFont(PUBLIC / 'fonts/bricolage-grotesque-latin.woff2')
    eixos = {eixo.axisTag: eixo.defaultValue for eixo in fonte['fvar'].axes}
    eixos.update({'wght': 800, **({'opsz': 96} if 'opsz' in eixos else {})})
    fixa = instantiateVariableFont(fonte, eixos)
    glifos, mapa = fixa.getGlyphSet(), fixa.getBestCmap()
    escala = 122 / fixa['head'].unitsPerEm
    x, base = 138.0, 92.0
    caneta = SVGPathPen(glifos, ntos=lambda v: f'{v:.1f}'.rstrip('0').rstrip('.'))
    for letra in 'auê':
        glifo = glifos[mapa[ord(letra)]]
        glifo.draw(TransformPen(caneta, (escala, 0, 0, -escala, x, base)))
        x += (glifo.width - 0.03 * fixa['head'].unitsPerEm) * escala
    return caneta.getCommands(), round(x + 4)


def svg(conteudo: str, caixa: str, largura: int, altura: int) -> str:
    return (f'<svg xmlns="http://www.w3.org/2000/svg" width="{largura}" height="{altura}" '
            f'viewBox="{caixa}" role="img" aria-label="Auê">{conteudo}</svg>\n')


def icone(tamanho: int, ocupacao: float, desenho: str, fundo: str | None = None) -> str:
    """Símbolo centrado num quadrado; `ocupacao` é a fração da largura tomada pelo balão."""
    lado = 114 / ocupacao
    canto = 64 - lado / 2
    base = f'<rect x="{canto}" y="{canto}" width="{lado}" height="{lado}" fill="{fundo}"/>' if fundo else ''
    return svg(base + desenho, f'{canto} {canto} {lado} {lado}', tamanho, tamanho)


def main() -> None:
    caminho_do_nome, largura = nome()

    (RAIZ / 'src/nucleo/marca/marcaCaminhos.ts').write_text(
        '// Gerado por docs/design/design-system/system/scripts/gerar-bocao.py. Não edite à mão.\n'
        f'export const CAIXA_DA_MARCA = {{ x: 4, y: 4, largura: {largura - 4}, altura: 120 }} as const;\n'
        f'export const DESENHO_DO_SIMBOLO = {json.dumps(simbolo())};\n'
        f'export const CAMINHO_DO_NOME = {json.dumps(caminho_do_nome)};\n',
        encoding='utf-8', newline='\n')

    lockup = simbolo() + f'<path fill="{CREME}" d="{caminho_do_nome}"/>'
    escala = 860 / (largura - 4)
    og = svg(f'<rect width="1200" height="630" fill="{FUNDO}"/>'
             f'<g transform="translate({170 - 4 * escala:.1f} {315 - 64 * escala:.1f}) scale({escala:.4f})">{lockup}</g>',
             '0 0 1200 630', 1200, 630)

    trabalhos = {
        'favicon-16.png': (icone(16, 0.98, simbolo_pequeno()), 16, 16),
        'favicon-32.png': (icone(32, 0.98, simbolo()), 32, 32),
        'favicon-48.png': (icone(48, 0.98, simbolo()), 48, 48),
        'apple-touch-icon.png': (icone(180, 0.78, simbolo(), FUNDO), 180, 180),
        'android-chrome-192.png': (icone(192, 0.80, simbolo(), FUNDO), 192, 192),
        'android-chrome-512.png': (icone(512, 0.80, simbolo(), FUNDO), 512, 512),
        'maskable-192.png': (icone(192, 0.62, simbolo(), FUNDO), 192, 192),
        'maskable-512.png': (icone(512, 0.62, simbolo(), FUNDO), 512, 512),
        'og-image.png': (og, 1200, 630),
    }
    SAIDA.mkdir(parents=True, exist_ok=True)
    with tempfile.TemporaryDirectory() as tmp:
        fila = Path(tmp) / 'fila.json'
        fila.write_text(json.dumps([
            {'svg': desenho, 'largura': w, 'altura': h, 'destino': str(SAIDA / nome_do_arquivo)}
            for nome_do_arquivo, (desenho, w, h) in trabalhos.items()]), encoding='utf-8')
        subprocess.run(['node', str(AQUI / 'rasterizar-marca.mjs'), str(fila)], check=True, cwd=RAIZ)

    camadas = [Image.open(SAIDA / f'favicon-{t}.png').convert('RGBA') for t in (16, 32, 48)]
    camadas[2].save(SAIDA / 'favicon.ico', sizes=[(16, 16), (32, 32), (48, 48)], append_images=camadas[:2])

    (SAIDA / 'favicon.svg').write_text(icone(512, 0.98, simbolo_pequeno()), encoding='utf-8', newline='\n')

    # Uma cor só: o navegador pinta a silhueta, a cara fica vazada.
    cara = (f'<g fill="#000"><path d="{SOBRANCELHAS}"/><ellipse cx="65" cy="82" rx="24" ry="18"/></g>')
    (SAIDA / 'safari-pinned-tab.svg').write_text(
        svg(f'<mask id="cara"><rect width="128" height="128" fill="#fff"/>{cara}</mask>'
            f'<path mask="url(#cara)" d="{BALAO}"/>', '0 0 128 128', 128, 128),
        encoding='utf-8', newline='\n')

    for gerado, servido in [
        ('favicon.ico', 'favicon.ico'), ('favicon.svg', 'favicon.svg'),
        ('apple-touch-icon.png', 'apple-touch-icon.png'),
        ('android-chrome-192.png', 'pwa-192x192.png'), ('android-chrome-512.png', 'pwa-512x512.png'),
        ('maskable-512.png', 'pwa-maskable-512x512.png'), ('og-image.png', 'og-image.png'),
    ]:
        shutil.copyfile(SAIDA / gerado, PUBLIC / servido)


if __name__ == '__main__':
    main()
