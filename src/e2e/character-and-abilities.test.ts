import { expect, test } from 'vitest';
import {
  expectBannerToContain,
  expectTextMissing,
  expectTextVisible,
  openApp,
  reopenApp
} from './playwright-harness';

test('changing path and career updates the shell and active abilities', async () => {
  const page = await openApp('/character');

  await page.getByRole('combobox', { name: 'Path' }).selectOption('mage');
  await page.getByRole('combobox', { name: 'Career' }).selectOption('battle-mage');

  await expectBannerToContain('Mage');
  await expectBannerToContain('Battle Mage');
  await expectTextVisible('Focus');
  await expectTextVisible('Heal');

  await page.getByRole('link', { name: 'Abilities' }).click();

  await expectTextVisible('Focus');
  await expectTextVisible('Heal');
  await expectTextVisible('From: Battle Mage career');
  await expectTextVisible('Bleed');
});

test('character attributes display item-backed totals and stop at the bonus floor', async () => {
  const page = await openApp('/equipment');
  const dialog = page.getByRole('dialog', { name: 'main hand' });

  await page.getByRole('button', { name: 'Edit item in main hand' }).click();
  await dialog.waitFor();
  await dialog.getByRole('textbox', { name: 'Name' }).fill('Fleet Dagger');
  await dialog.getByRole('spinbutton', { name: 'Speed' }).fill('1');
  await dialog.getByRole('spinbutton', { name: 'Brawn' }).fill('0');
  await dialog.getByRole('button', { name: 'Save Item' }).click();

  await page.getByRole('link', { name: 'Character' }).click();

  const speedCard = page.locator('.attributes article').filter({ hasText: 'Speed' });
  const speedSummary = speedCard.locator('.attribute-summary');
  const speedValue = speedCard.locator('strong');

  await expect.poll(async () => (await speedValue.textContent())?.trim()).toBe('1');
  await speedSummary.focus();
  await speedCard.getByRole('tooltip').waitFor();
  await expect
    .poll(async () => await speedCard.getByRole('button', { name: '-' }).isDisabled())
    .toBe(true);

  await speedCard.getByRole('button', { name: '+' }).click();
  await expect.poll(async () => (await speedValue.textContent())?.trim()).toBe('2');

  await speedCard.getByRole('button', { name: '-' }).click();
  await expect.poll(async () => (await speedValue.textContent())?.trim()).toBe('1');
  await expect
    .poll(async () => await speedCard.getByRole('button', { name: '-' }).isDisabled())
    .toBe(true);
});

test('character gold input updates the live sheet and persists manual totals', async () => {
  const page = await openApp('/character');
  const goldCard = page.locator('.attributes article').filter({ hasText: 'Gold' });
  const goldValue = goldCard.locator('strong');

  await expect.poll(async () => (await goldValue.textContent())?.trim()).toBe('12');
  await expect
    .poll(async () => await goldCard.getByRole('button', { name: 'Increase gold' }).count())
    .toBe(0);
  await expect
    .poll(async () => await goldCard.getByRole('button', { name: 'Decrease gold' }).count())
    .toBe(0);

  await goldCard.getByRole('spinbutton', { name: 'Set gold' }).fill('27');
  await goldCard.getByRole('button', { name: 'Set gold' }).click();
  await expect.poll(async () => (await goldValue.textContent())?.trim()).toBe('27');
  await expectBannerToContain('27');

  const reopenedPage = await reopenApp('/character');
  const persistedGoldValue = reopenedPage
    .locator('.attributes article')
    .filter({ hasText: 'Gold' })
    .locator('strong');

  await expect.poll(async () => (await persistedGoldValue.textContent())?.trim()).toBe('27');
  await expectBannerToContain('27');
});

test('the glossary search stays broad while the type filter narrows results', async () => {
  const page = await openApp('/abilities');

  await page.getByPlaceholder('Search abilities or linked rules').fill('holy ashes');
  await expectTextVisible('Ashes');

  await page.getByRole('combobox', { name: 'Type' }).selectOption('sp');
  await expectTextVisible('Ashes');

  await page.getByRole('combobox', { name: 'Type' }).selectOption('pa');
  await expectTextMissing('Ashes');
});
