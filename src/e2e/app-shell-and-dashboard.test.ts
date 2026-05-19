import { test } from 'vitest';
import { expectBannerToContain, expectTextVisible, openApp } from './playwright-harness';

test('boots with the seeded hero and navigates through every current page', async () => {
  const page = await openApp();

  await page.getByRole('heading', { level: 1, name: 'Aren Vale' }).waitFor();
  await expectBannerToContain('Traveller');
  await expectTextVisible('Current Sheet');

  await page.getByRole('link', { name: 'Character' }).click();
  await expectTextVisible('Path & Career');

  await page.getByRole('link', { name: 'Equipment' }).click();
  await expectTextVisible(/^main hand$/i);
  await expectTextVisible('Iron Sword');

  await page.getByRole('link', { name: 'Backpack' }).click();
  await page.getByRole('button', { name: 'Add to backpack' }).waitFor();
  await expectTextVisible('2/5 slots used');

  await page.getByRole('link', { name: 'Abilities' }).click();
  await expectTextVisible('Browse Glossary');
  await expectTextVisible('Glossary Seed');

  await page.getByRole('link', { name: 'History' }).click();
  await expectTextVisible('Hero sheet created with traveller defaults.');

  await page.getByRole('link', { name: 'Settings' }).click();
  await expectTextVisible('Autosave is on');
});

test('quick actions update hero vitals and recent history on the live sheet', async () => {
  const page = await openApp();

  await page.getByRole('button', { name: 'Take 4 damage' }).click();
  await page.getByRole('button', { name: 'Gain 10 gold' }).click();

  await expectBannerToContain('26/30');
  await expectBannerToContain('22');
  await expectTextVisible('Health lost by 4.');
  await expectTextVisible('Gold increased by 10.');
});
