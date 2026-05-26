import { type Page } from 'playwright';
import { expect, test } from 'vitest';
import { expectTextMissing, expectTextVisible, openApp } from './playwright-harness';

test('editing an equipped item updates the slot summary and active item abilities', async () => {
  const page = await openApp('/equipment');
  const dialog = page.getByRole('dialog', { name: 'main hand' });

  await page.getByRole('button', { name: 'Edit item in main hand' }).click();
  await dialog.waitFor();
  await dialog.getByRole('textbox', { name: 'Name' }).fill('Rune Sabre');
  await dialog.getByRole('spinbutton', { name: 'Speed' }).fill('2');
  await dialog.getByRole('spinbutton', { name: 'Brawn' }).fill('3');
  await dialog.getByRole('searchbox', { name: 'Abilities' }).fill('heal');
  await dialog.getByRole('button', { name: /Heal/ }).click();
  await dialog.getByRole('button', { name: 'Save Item' }).click();

  await expectTextVisible('Rune Sabre');
  await expectTextVisible(/speed \+2/i);
  await expectTextVisible(/brawn \+3/i);

  await page.getByRole('link', { name: 'Abilities' }).click();

  await expectTextVisible('Heal');
  await expectTextVisible('From: Rune Sabre');
});

test('socket bonuses add and remove active abilities through the live equipment flow', async () => {
  const page = await openApp('/equipment');

  await page.getByRole('combobox', { name: 'Add bonus to main hand' }).selectOption('ember-dye');
  await page.getByRole('button', { name: 'Attach bonus to main hand' }).click();
  await expectTextVisible('Ember Dye');

  await page.getByRole('link', { name: 'Abilities' }).click();
  await expectTextVisible('Fire aura');
  await expectTextVisible('From: Ember Dye on Iron Sword');

  await page.getByRole('link', { name: 'Equipment' }).click();
  await page.getByRole('button', { name: 'Remove Ember Dye from main hand' }).click();

  await page.getByRole('link', { name: 'Abilities' }).click();
  await expectTextMissing('From: Ember Dye on Iron Sword');
});

test('backpack items can be added, edited, and removed through the dialog flow', async () => {
  const page = await openApp('/backpack');
  const dialog = page.getByRole('dialog', { name: 'Backpack Entry' });

  await page.getByRole('button', { name: 'Add to backpack' }).click();
  await dialog.waitFor();
  await dialog.getByRole('textbox', { name: 'Name' }).fill('Traveler Rope');
  await dialog.getByRole('spinbutton', { name: 'Uses' }).fill('3');
  await dialog.getByRole('button', { name: 'Save Item' }).click();

  await expectTextVisible('Traveler Rope');
  await expectTextVisible('consumable · 3 use');

  await page.getByRole('button', { name: 'Edit backpack item Traveler Rope' }).click();
  await dialog.waitFor();
  await dialog.getByRole('textbox', { name: 'Name' }).fill('Traveler Rope Bundle');
  await dialog.getByRole('combobox', { name: 'Kind' }).selectOption('misc');
  await dialog.getByRole('spinbutton', { name: 'Uses' }).fill('5');
  await dialog.getByRole('button', { name: 'Save Item' }).click();

  await expectTextVisible('Traveler Rope Bundle');
  await expectTextVisible('misc · 5 use');

  await page.getByRole('button', { name: 'Remove backpack item Traveler Rope Bundle' }).click();
  await expectTextMissing('Traveler Rope Bundle');
  await expectTextVisible('2/5 slots used');
});

test('backpack capacity stops at five items and disables further adds', async () => {
  const page = await openApp('/backpack');

  await addBackpackItem(page, 'Field Rations', '2');
  await addBackpackItem(page, 'Moon Tonic', '1');
  await addBackpackItem(page, 'Torch Kit', '4');

  await expectTextVisible('5/5 slots used');
  await expectTextVisible('0 slots remaining');
  await expect
    .poll(async () => await page.getByRole('button', { name: 'Add to backpack' }).isDisabled())
    .toBe(true);
});

async function addBackpackItem(page: Page, name: string, uses: string): Promise<void> {
  const dialog = page.getByRole('dialog', { name: 'Backpack Entry' });

  await page.getByRole('button', { name: 'Add to backpack' }).click();
  await dialog.waitFor();
  await dialog.getByRole('textbox', { name: 'Name' }).fill(name);
  await dialog.getByRole('spinbutton', { name: 'Uses' }).fill(uses);
  await dialog.getByRole('button', { name: 'Save Item' }).click();
}
