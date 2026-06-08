import { expect, test } from 'vitest';
import {
  expectBannerToContain,
  expectTextMissing,
  expectTextVisible,
  openApp,
  reopenApp
} from './playwright-harness';

test('career dialog updates the shell and active abilities', async () => {
  const page = await openApp('/character');

  await page.getByRole('combobox', { name: 'Path' }).selectOption('mage');
  await expect
    .poll(async () => await page.getByRole('combobox', { name: 'Career' }).count())
    .toBe(0);

  await page.getByRole('button', { name: 'Set career' }).click();
  const dialog = page.getByRole('dialog', { name: 'Set Career' });
  await dialog.getByRole('textbox', { name: 'Career name' }).fill('Battle Mage');
  await dialog.getByPlaceholder('Search abilities').fill('focus');
  await dialog.getByRole('button', { name: 'Focus mo', exact: true }).click();
  await dialog.getByPlaceholder('Search abilities').fill('heal');
  await dialog.getByRole('button', { name: 'Heal mo', exact: true }).click();
  await dialog.getByRole('button', { name: 'Save career' }).click();

  await expectBannerToContain('Mage');
  await expectBannerToContain('Battle Mage');
  await expectTextVisible('Focus');
  await expectTextVisible('Heal');

  await page.getByRole('link', { name: 'Abilities' }).click();

  await expectTextVisible('Focus');
  await expectTextVisible('Heal');
  await expectTextVisible('From: Battle Mage career');
  await expectTextVisible('Bleed');

  await expect
    .poll(
      async () =>
        await page.evaluate(() => {
          const savedHero = localStorage.getItem('gamebook-character-sheet.hero');
          const parsed = savedHero
            ? (JSON.parse(savedHero) as { career?: { name?: unknown } })
            : undefined;
          return typeof parsed?.career?.name === 'string' ? parsed.career.name : undefined;
        })
    )
    .toBe('Battle Mage');

  const reopenedPage = await reopenApp('/character');

  await expectBannerToContain('Battle Mage');
  await reopenedPage.getByRole('button', { name: 'Set career' }).click();
  const editDialog = reopenedPage.getByRole('dialog', { name: 'Set Career' });
  await expect
    .poll(async () => await editDialog.getByRole('textbox', { name: 'Career name' }).inputValue())
    .toBe('Battle Mage');

  await editDialog.getByRole('textbox', { name: 'Career name' }).fill('Field Medic');
  await editDialog.getByRole('button', { name: /Focus/ }).click();
  await editDialog.getByRole('button', { name: 'Save career' }).click();
  await expectBannerToContain('Field Medic');

  const currentCareerAbilities = reopenedPage.locator('.career-abilities');
  await expect
    .poll(
      async () => await currentCareerAbilities.locator('li').filter({ hasText: 'Heal' }).count()
    )
    .toBe(1);
  await expect
    .poll(
      async () => await currentCareerAbilities.locator('li').filter({ hasText: 'Focus' }).count()
    )
    .toBe(0);

  await reopenedPage.getByRole('link', { name: 'Abilities' }).click();
  const activeAbilitiesCard = reopenedPage.locator('.card').filter({
    hasText: 'Active Sheet Abilities'
  });
  await expect
    .poll(async () => await activeAbilitiesCard.getByText('From: Field Medic career').count())
    .toBe(1);
  await expect.poll(async () => await activeAbilitiesCard.getByText('Focus').count()).toBe(0);
  await reopenedPage.getByRole('link', { name: 'Character' }).click();

  await reopenedPage.getByRole('button', { name: 'Set career' }).click();
  await reopenedPage
    .getByRole('dialog', { name: 'Set Career' })
    .getByRole('button', {
      name: 'Clear career'
    })
    .click();

  await expectTextVisible('No career set');
});

test('character name input updates the shell and persists', async () => {
  const page = await openApp('/character');
  const nameInput = page.getByRole('textbox', { name: 'Name' });

  await nameInput.fill('Mira Vale');
  await page.getByRole('heading', { level: 1, name: 'Mira Vale' }).waitFor();

  await nameInput.fill('');
  await page.getByRole('heading', { level: 1, name: 'Unnamed Hero' }).waitFor();

  await nameInput.fill('Mira Vale');

  const reopenedPage = await reopenApp('/character');

  await reopenedPage.getByRole('heading', { level: 1, name: 'Mira Vale' }).waitFor();
  await expect
    .poll(async () => await reopenedPage.getByRole('textbox', { name: 'Name' }).inputValue())
    .toBe('Mira Vale');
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

test('character code words and notes update the live sheet and persist', async () => {
  const page = await openApp('/character');
  const codeWordsCard = page.locator('.card').filter({ hasText: 'Code Words' });
  const notesCard = page.locator('.card').filter({ hasText: 'Notes' });
  const codeWordInput = codeWordsCard.getByRole('textbox', { name: 'New code word' });

  await expect
    .poll(async () => await codeWordsCard.getByRole('button', { name: 'Add code word' }).count())
    .toBe(0);

  await codeWordInput.fill('  Dragon  ');
  await codeWordInput.press('Enter');
  await expectTextVisible('Dragon');

  await codeWordsCard.getByRole('button', { name: 'Remove code word Dragon' }).click();
  await expectTextMissing('Dragon');

  await codeWordInput.fill('Citadel');
  await codeWordInput.press('Enter');
  await notesCard.getByRole('textbox', { name: 'Hero notes' }).fill('First clue\nSecond clue');

  await expect
    .poll(
      async () =>
        await page.evaluate(() => {
          const savedHero = localStorage.getItem('gamebook-character-sheet.hero');
          const parsed = savedHero
            ? (JSON.parse(savedHero) as { codeWords?: unknown; notes?: unknown })
            : undefined;

          return {
            hasCitadel: Array.isArray(parsed?.codeWords) && parsed.codeWords.includes('Citadel'),
            notes: typeof parsed?.notes === 'string' ? parsed.notes : ''
          };
        })
    )
    .toEqual({ hasCitadel: true, notes: 'First clue\nSecond clue' });

  const reopenedPage = await reopenApp('/character');
  const reopenedNotes = reopenedPage
    .locator('.card')
    .filter({ hasText: 'Notes' })
    .getByRole('textbox', { name: 'Hero notes' });

  await expectTextVisible('Citadel');
  await expect.poll(async () => await reopenedNotes.inputValue()).toBe('First clue\nSecond clue');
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
