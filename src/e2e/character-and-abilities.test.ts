import { test } from 'vitest';
import {
  expectBannerToContain,
  expectTextMissing,
  expectTextVisible,
  openApp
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

test('the glossary search stays broad while the type filter narrows results', async () => {
  const page = await openApp('/abilities');

  await page.getByPlaceholder('Search abilities or linked rules').fill('holy ashes');
  await expectTextVisible('Ashes');

  await page.getByRole('combobox', { name: 'Type' }).selectOption('sp');
  await expectTextVisible('Ashes');

  await page.getByRole('combobox', { name: 'Type' }).selectOption('pa');
  await expectTextMissing('Ashes');
});
