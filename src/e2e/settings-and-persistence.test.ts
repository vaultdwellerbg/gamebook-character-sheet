import { readFile } from 'node:fs/promises';
import { Buffer } from 'node:buffer';
import { type Page } from 'playwright';
import { expect, test } from 'vitest';
import { expectBannerToContain, expectTextVisible, openApp, reopenApp } from './playwright-harness';

test('invalid JSON imports surface the parse failure to the user', async () => {
  const page = await openApp('/settings');

  await page.getByPlaceholder('Paste hero JSON here').fill('{oops');
  await page.getByRole('button', { name: 'Import JSON' }).click();

  await expectTextVisible('The import JSON could not be parsed.');
});

test('JSON file upload confirms before replacing the current hero state', async () => {
  const page = await openApp('/settings');

  await chooseJsonFile(page, 'file-hero.json', createHeroImportJson('File Hero', 'mage'));

  const dialog = page.getByRole('dialog', { name: 'Import JSON file' });
  await dialog.waitFor();
  await expect.poll(async () => await dialog.textContent()).toContain('file-hero.json');
  await page.getByRole('heading', { level: 1, name: 'Unnamed Hero' }).waitFor();

  await dialog.getByRole('button', { name: 'Import and replace current state' }).click();

  await expectTextVisible('Hero JSON imported successfully.');
  await page.getByRole('heading', { level: 1, name: 'File Hero' }).waitFor();
  await expectBannerToContain('Mage');
});

test('JSON file upload cancellation leaves the current hero unchanged', async () => {
  const page = await openApp('/settings');

  await chooseJsonFile(page, 'file-hero.json', createHeroImportJson('File Hero', 'mage'));

  const dialog = page.getByRole('dialog', { name: 'Import JSON file' });
  await dialog.getByRole('button', { name: 'Cancel' }).click();

  await expect.poll(async () => await dialog.count()).toBe(0);
  await page.getByRole('heading', { level: 1, name: 'Unnamed Hero' }).waitFor();
  await expectBannerToContain('Traveller');
});

test('JSON file upload reports existing validation errors after confirmation', async () => {
  const page = await openApp('/settings');

  await chooseJsonFile(page, 'broken.json', '{oops');

  await page
    .getByRole('dialog', { name: 'Import JSON file' })
    .getByRole('button', { name: 'Import and replace current state' })
    .click();

  await expectTextVisible('The import JSON could not be parsed.');
  await page.getByRole('heading', { level: 1, name: 'Unnamed Hero' }).waitFor();
});

test('JSON file upload reports validation errors for an invalid hero structure', async () => {
  const page = await openApp('/settings');

  await chooseJsonFile(page, 'invalid-hero.json', JSON.stringify({ unexpected: 'value' }));
  await page
    .getByRole('dialog', { name: 'Import JSON file' })
    .getByRole('button', { name: 'Import and replace current state' })
    .click();

  await expectTextVisible('That JSON does not match the hero sheet structure yet.');
  await page.getByRole('heading', { level: 1, name: 'Unnamed Hero' }).waitFor();
});

test('valid imports update the hero sheet and reset restores the blank traveller shell', async () => {
  const page = await openApp('/settings');

  await page.getByPlaceholder('Paste hero JSON here').fill(
    JSON.stringify({
      id: 'hero-imported',
      name: 'Selene Ward',
      path: 'mage',
      career: { name: 'Battle Mage', abilityIds: ['focus', 'heal'] },
      attributes: {
        speed: 2,
        brawn: 1,
        magic: 5,
        armour: 1,
        health: { current: 18, max: 24 }
      },
      gold: 42,
      backpack: [],
      equipment: { slots: {} },
      abilities: {
        careerAbilityIds: [],
        itemAbilityIds: [],
        activeSetAbilityIds: []
      },
      history: []
    })
  );
  await page.getByRole('button', { name: 'Import JSON' }).click();

  await expectTextVisible('Hero JSON imported successfully.');
  await page.getByRole('heading', { level: 1, name: 'Selene Ward' }).waitFor();
  await expectBannerToContain('Mage');
  await expectBannerToContain('Battle Mage');
  await expectBannerToContain('42');

  await page.getByRole('link', { name: 'History' }).click();
  await expectTextVisible('Hero sheet imported from JSON.');

  await page.getByRole('link', { name: 'Settings' }).click();
  await page.getByRole('button', { name: 'Reset hero' }).click();

  await page.getByRole('heading', { level: 1, name: 'Unnamed Hero' }).waitFor();
  await expectBannerToContain('Traveller');
});

test('export downloads the current hero JSON and confirms the action', async () => {
  const page = await openApp('/settings');

  const [download] = await Promise.all([
    page.waitForEvent('download'),
    page.getByRole('button', { name: 'Download JSON' }).click()
  ]);
  const downloadPath = await download.path();

  if (!downloadPath) {
    throw new Error('The export download did not produce a local file path.');
  }

  const exportedJson = await readFile(downloadPath, 'utf8');

  await expectTextVisible('Hero JSON exported.');
  expect(exportedJson).toContain('"name": ""');
  expect(exportedJson).toContain('"gold": 0');
});

test('autosave survives a full remount when storage is preserved', async () => {
  const page = await openApp('/character');

  await page.getByRole('button', { name: 'Increase maximum health' }).click();
  await page.getByRole('combobox', { name: 'Path' }).selectOption('mage');
  await expectBannerToContain('30/31');
  await expectBannerToContain('Mage');

  await reopenApp('/history');

  await expectBannerToContain('30/31');
  await expectBannerToContain('Mage');
  await expectTextVisible('Path set to mage.');
  await expectTextVisible('Maximum health increased by 1.');
});

test('manual saves can replace the current state and survive a remount', async () => {
  const page = await openApp('/settings');

  await page.getByLabel('Manual save name').fill('Before danger');
  await page.getByRole('button', { name: 'Create manual save' }).click();
  await expectTextVisible('Manual save "Before danger" created.');

  await page.getByRole('link', { name: 'Character' }).click();
  await page.getByRole('button', { name: 'Increase maximum health' }).click();
  await page.getByRole('combobox', { name: 'Path' }).selectOption('mage');
  await expectBannerToContain('30/31');
  await expectBannerToContain('Mage');

  await page.getByRole('link', { name: 'Settings' }).click();
  await page
    .getByRole('listitem')
    .filter({ hasText: 'Before danger' })
    .getByRole('button', { name: 'Load and replace current state' })
    .click();
  await expectTextVisible('Manual save "Before danger" loaded into the current state.');
  await expectBannerToContain('30/30');
  await expectBannerToContain('Traveller');

  await reopenApp('/settings');

  await expectTextVisible('Before danger');
  await expectBannerToContain('30/30');
  await expectBannerToContain('Traveller');
});

function createHeroImportJson(
  name: string,
  path: 'traveller' | 'warrior' | 'rogue' | 'mage'
): string {
  return JSON.stringify({
    id: 'hero-file-imported',
    name,
    path,
    attributes: {
      speed: 2,
      brawn: 1,
      magic: 5,
      armour: 1,
      health: { current: 18, max: 24 }
    },
    gold: 42,
    backpack: [],
    equipment: { slots: {} },
    abilities: {
      careerAbilityIds: [],
      itemAbilityIds: [],
      activeSetAbilityIds: []
    },
    history: []
  });
}

async function chooseJsonFile(page: Page, name: string, contents: string): Promise<void> {
  const fileChooserPromise = page.waitForEvent('filechooser');
  await page.getByRole('button', { name: 'Upload JSON file' }).click();
  const fileChooser = await fileChooserPromise;

  await fileChooser.setFiles({
    name,
    mimeType: 'application/json',
    buffer: Buffer.from(contents)
  });
}
