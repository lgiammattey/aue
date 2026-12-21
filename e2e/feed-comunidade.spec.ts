import { expect, test } from '@playwright/test';

const url = `http://127.0.0.1:${process.env.E2E_HARNESS_PORT ?? 4199}/e2e/harness.html?feed-comunidade=1`;

for (const largura of [1440, 390]) {
  test(`feed comunitário usa posts reais em ${largura}px`, async ({ page }, testInfo) => {
    await page.setViewportSize({ width: largura, height: largura === 390 ? 844 : 900 });
    await page.goto(url);
    const feed = page.getByRole('region', { name: 'Fixture visual do feed comunitário' });
    await expect(feed.locator('.feed-conversation')).toHaveCount(4);
    await expect(feed.getByText('vcs arrotam de boa na frente de qq um ou só depois de ter uma certa intimidade?')).toBeVisible();
    await expect(feed.locator('.conversation-preview')).toHaveCount(0);
    await expect(feed.getByRole('button', { name: /Comentar, 1 comentário/ })).toBeVisible();
    await expect(feed.getByText(/https:\/\/youtu\.be/)).toHaveCount(0);
    await expect(feed.getByRole('button', { name: /Puxar X1/ })).toHaveCount(0);
    const avatar = await feed.locator('.post-avatar-link').first().boundingBox();
    const autor = await feed.locator('.author-profile-link').first().boundingBox();
    expect((autor?.x ?? 0)).toBeGreaterThanOrEqual((avatar?.x ?? 0) + (avatar?.width ?? 0));
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(largura);
    await page.screenshot({ path: testInfo.outputPath(`feed-${largura}.png`), fullPage: true });
  });
}
