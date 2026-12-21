// Passa os SVGs da marca para PNG no Chromium do Playwright. Chamado por gerar-bocao.py.
import { readFileSync } from 'node:fs';

import { chromium } from '@playwright/test';

const fila = JSON.parse(readFileSync(process.argv[2], 'utf8'));
const navegador = await chromium.launch();
try {
  const pagina = await navegador.newPage();
  for (const { svg, largura, altura, destino } of fila) {
    await pagina.setViewportSize({ width: largura, height: altura });
    await pagina.setContent(`<style>html,body{margin:0;background:transparent}svg{display:block}</style>${svg}`);
    await pagina.screenshot({ path: destino, omitBackground: true });
  }
} finally {
  await navegador.close();
}
