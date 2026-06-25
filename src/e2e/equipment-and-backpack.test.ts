import { type Page } from 'playwright';
import { expect, test } from 'vitest';
import { expectTextMissing, expectTextVisible, openApp, reopenApp } from './playwright-harness';

test('editing an equipped item updates the slot summary and active item abilities', async () => {
  const page = await openApp('/equipment');
  const dialog = page.getByRole('dialog', { name: 'main hand' });

  await page.getByRole('button', { name: 'Add item to main hand' }).click();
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

test('equipment hides socket bonus controls until custom bonus data is defined', async () => {
  const page = await openApp('/equipment');

  await expect.poll(async () => await page.getByText('Socket bonuses').isVisible()).toBe(false);
  await expect.poll(async () => await page.getByText('Rune of Swiftness').isVisible()).toBe(false);
  await expect
    .poll(async () => await page.getByText('No runes, glyphs, or dyes attached yet.').isVisible())
    .toBe(false);
  await expect
    .poll(async () => await page.getByRole('combobox', { name: /Add bonus/i }).count())
    .toBe(0);
  await expect
    .poll(async () => await page.getByRole('button', { name: /Attach bonus/i }).count())
    .toBe(0);
});

test('safe house stashes and re-equips equipment and backpack items', async () => {
  let page = await openApp('/equipment');

  await addEquipmentItem(page, 'Iron Sword');
  await page.getByRole('button', { name: 'Stash item from main hand' }).click();
  await page.getByRole('link', { name: 'Stash' }).click();

  await expectTextVisible('1/4 objects stored');
  await expectTextVisible('Iron Sword');
  await expectTextVisible('Equipment · main hand');

  await page.getByRole('button', { name: 'Re-equip Iron Sword' }).click();
  await expectTextVisible('0/4 objects stored');

  await page.getByRole('link', { name: 'Equipment' }).click();
  await expectTextVisible('Iron Sword');

  await page.getByRole('link', { name: 'Backpack' }).click();
  await addBackpackItem(page, 'Flask of Healing', '1');
  await page.getByRole('button', { name: 'Stash backpack item Flask of Healing' }).click();
  await page.getByRole('link', { name: 'Stash' }).click();

  await expectTextVisible('Flask of Healing');
  await expectTextVisible('Backpack · consumable · 1 use');

  page = await reopenApp('/stash');

  await expectTextVisible('Flask of Healing');
  await page.getByRole('button', { name: 'Re-equip Flask of Healing' }).click();
  await page.getByRole('link', { name: 'Backpack' }).click();

  await expectTextVisible('Flask of Healing');
});

test('backpack items can be added, edited, and removed through the dialog flow', async () => {
  const page = await openApp('/backpack');
  const addDialog = page.getByRole('dialog', { name: 'Add Backpack Item' });

  await page.getByRole('button', { name: 'Add to backpack' }).click();
  await addDialog.waitFor();
  await addDialog.getByRole('textbox', { name: 'Name' }).fill('Traveler Rope');
  await addDialog.getByRole('spinbutton', { name: 'Uses' }).fill('3');
  await addDialog.getByRole('button', { name: 'Save Item' }).click();

  await expectTextVisible('Traveler Rope');
  await expectTextVisible('consumable · 3 use');

  const editDialog = page.getByRole('dialog', { name: 'Edit Backpack Item' });

  await page.getByRole('button', { name: 'Edit backpack item Traveler Rope' }).click();
  await editDialog.waitFor();
  await editDialog.getByRole('textbox', { name: 'Name' }).fill('Traveler Rope Bundle');
  await editDialog.getByRole('combobox', { name: 'Kind' }).selectOption('misc');
  await expect
    .poll(async () => await editDialog.getByRole('spinbutton', { name: 'Uses' }).count())
    .toBe(0);
  await editDialog.getByRole('button', { name: 'Save Item' }).click();

  await expectTextVisible('Traveler Rope Bundle');
  await expectTextVisible('misc');
  await expectTextMissing('misc · 3 use');

  await page.getByRole('button', { name: 'Remove backpack item Traveler Rope Bundle' }).click();
  await expectTextMissing('Traveler Rope Bundle');
  await expectTextVisible('0/5 slots used');
});

test('backpack item abilities are active while carried and inactive while stashed', async () => {
  const page = await openApp('/backpack');

  await addBackpackItem(page, 'Field Manual', '1', 'heal');

  await expectTextVisible('Field Manual');
  await expectTextVisible('abilities: Heal');

  await page.getByRole('link', { name: 'Abilities' }).click();
  await expectTextVisible('From: Field Manual in backpack');

  await page.getByRole('link', { name: 'Backpack' }).click();
  await page.getByRole('button', { name: 'Stash backpack item Field Manual' }).click();
  await page.getByRole('link', { name: 'Abilities' }).click();

  await expectTextMissing('From: Field Manual in backpack');

  await page.getByRole('link', { name: 'Stash' }).click();
  await expectTextVisible('Abilities: Heal');

  await page.getByRole('button', { name: 'Re-equip Field Manual' }).click();
  await page.getByRole('link', { name: 'Abilities' }).click();

  await expectTextVisible('From: Field Manual in backpack');
});

test('backpack capacity stops at five items and disables further adds', async () => {
  const page = await openApp('/backpack');

  await addBackpackItem(page, 'Field Rations', '2');
  await addBackpackItem(page, 'Moon Tonic', '1');
  await addBackpackItem(page, 'Torch Kit', '4');
  await addBackpackItem(page, 'Lockpick Case', '3');
  await addBackpackItem(page, 'Reserve Flask', '1');

  await expectTextVisible('5/5 slots used');
  await expectTextVisible('0 slots remaining');
  await expect
    .poll(async () => await page.getByRole('button', { name: 'Add to backpack' }).isDisabled())
    .toBe(true);
});

async function addBackpackItem(
  page: Page,
  name: string,
  uses: string,
  abilitySearch?: string
): Promise<void> {
  const dialog = page.getByRole('dialog', { name: 'Add Backpack Item' });

  await page.getByRole('button', { name: 'Add to backpack' }).click();
  await dialog.waitFor();
  await dialog.getByRole('textbox', { name: 'Name' }).fill(name);
  await dialog.getByRole('spinbutton', { name: 'Uses' }).fill(uses);

  if (abilitySearch) {
    await dialog.getByRole('searchbox', { name: 'Abilities' }).fill(abilitySearch);
    await dialog.getByRole('button', { name: /Heal/ }).click();
  }

  await dialog.getByRole('button', { name: 'Save Item' }).click();
}

async function addEquipmentItem(page: Page, name: string): Promise<void> {
  const dialog = page.getByRole('dialog', { name: 'main hand' });

  await page.getByRole('button', { name: 'Add item to main hand' }).click();
  await dialog.waitFor();
  await dialog.getByRole('textbox', { name: 'Name' }).fill(name);
  await dialog.getByRole('button', { name: 'Save Item' }).click();
}
