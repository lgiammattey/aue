import { expect, test } from '@playwright/test';

const url = `http://127.0.0.1:${process.env.E2E_HARNESS_PORT ?? 4199}/e2e/harness.html?feed-comunidade=1`;

for (const largura of [1440, 390]) {
  test(`feed comunitário usa posts reais em ${largura}px`, async ({ page }, testInfo) => {
    await page.setViewportSize({ width: largura, height: largura === 390 ? 844 : 900 });
    await page.goto(url);
    const feed = page.getByRole('region', { name: 'Fixture visual do feed comunitário' });
    await expect(feed.locator('.feed-conversation')).toHaveCount(4);
    await expect(feed.getByText('Nota 13 tá de sacanagem')).toBeVisible();
    await expect(feed.getByText('vcs arrotam de boa na frente de qq um ou só depois de ter uma certa intimidade?')).toBeVisible();
    await expect(feed.getByText('Só perto dos caras… arrotar perto das minas é foda.')).toBeVisible();
    await expect(feed.getByRole('button', { name: /Comentar, 1 comentário/ })).toBeVisible();
    await expect(feed.getByText(/https:\/\/youtu\.be/)).toHaveCount(0);
    await expect(feed.getByRole('button', { name: /Puxar X1/ })).toHaveCount(0);
    const audioResposta = feed.locator('.conversation-preview__audio').first();
    const player = await audioResposta.locator('.player-arroto').boundingBox();
    const nota = await audioResposta.locator('.audio-com-nota__nota').boundingBox();
    expect(player).not.toBeNull();
    expect(nota).not.toBeNull();
    expect(Math.abs((player?.y ?? 0) - (nota?.y ?? 0))).toBeLessThan(40);
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(largura);
    await page.screenshot({ path: testInfo.outputPath(`feed-${largura}.png`), fullPage: true });
    await page.getByText('Relação entre respostas, somente fixture sintética').click();
    await expect(page.locator('.conversation-preview__reply[data-nivel="2"]')).toBeVisible();
    await page.screenshot({ path: testInfo.outputPath(`niveis-${largura}.png`), fullPage: true });
  });
}
