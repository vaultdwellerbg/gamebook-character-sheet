import { expect, test } from 'vitest';
import { expectBannerToContain, expectTextVisible, openApp } from './playwright-harness';

test('boots with a blank hero shell and navigates through every current page', async () => {
  const page = await openApp();

  await page.getByRole('heading', { level: 1, name: 'Unnamed Hero' }).waitFor();
  await expectBannerToContain('Traveller');
  await expectTextVisible('Path & Career');

  await page.getByRole('link', { name: 'Equipment' }).click();
  await expectTextVisible(/^main hand$/i);
  await expect
    .poll(
      async () =>
        await page
          .locator('.slot-name')
          .filter({ hasText: /^ring$/ })
          .count()
    )
    .toBe(2);
  await expectTextVisible('Empty slot');

  await page.getByRole('link', { name: 'Backpack' }).click();
  await page.getByRole('button', { name: 'Add to backpack' }).waitFor();
  await expectTextVisible('0/5 slots used');

  await page.getByRole('link', { name: 'Stash' }).click();
  await expectTextVisible('Safe House');
  await expectTextVisible('0/4 objects stored');

  await page.getByRole('link', { name: 'Abilities' }).click();
  await expectTextVisible('Browse Glossary');
  await expectTextVisible('Ability Glossary');

  await page.getByRole('link', { name: 'Combat' }).click();
  await expectTextVisible('Assisted Combat Tracker');
  await expectTextVisible('Start combat');

  await page.getByRole('link', { name: 'History' }).click();
  await expect.poll(async () => await page.locator('.history-card').count()).toBe(0);

  await page.getByRole('link', { name: 'Settings' }).click();
  await expectTextVisible('Named checkpoints');
});

test('character controls update maximum health and history on the live sheet', async () => {
  const page = await openApp('/character');

  await page.getByRole('button', { name: 'Increase maximum health' }).click();

  await expectBannerToContain('30/31');

  await page.getByRole('link', { name: 'History' }).click();
  await expectTextVisible('Maximum health increased by 1.');
});
