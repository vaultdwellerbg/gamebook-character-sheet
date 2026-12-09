import { expect, test } from 'vitest';
import { type Locator, type Page } from 'playwright';
import { expectBannerToContain, expectTextVisible, openApp, reopenApp } from './playwright-harness';

function dieButton(page: Page, name: string): Locator {
  return page.getByRole('button', { name: new RegExp(`^(Roll|Reroll) ${name} square`) });
}

async function dieValue(page: Page, name: string): Promise<string> {
  return ((await dieButton(page, name).textContent()) ?? '').trim();
}

async function validDieValue(page: Page, name: string): Promise<string> {
  await expect
    .poll(async () => {
      const value = Number(await dieValue(page, name));
      return Number.isInteger(value) && value >= 1 && value <= 6;
    })
    .toBe(true);

  return dieValue(page, name);
}

async function rerollUntilChanged(page: Page, name: string): Promise<string> {
  const initialValue = await validDieValue(page, name);

  for (let attempt = 0; attempt < 30; attempt += 1) {
    await dieButton(page, name).click();

    try {
      await expect
        .poll(async () => await dieValue(page, name), {
          timeout: 500
        })
        .not.toBe(initialValue);
    } catch {
      continue;
    }

    const nextValue = await dieValue(page, name);

    if (nextValue !== initialValue) {
      return nextValue;
    }
  }

  throw new Error(`Expected ${name} to change after repeated rerolls.`);
}

async function rollChosenDice(
  page: Page,
  buttonName: string,
  dice: readonly number[]
): Promise<void> {
  // Pin Math.random so each die rolled by the next click takes the chosen value, then restore it.
  await page.evaluate(
    (randomValues) => {
      const originalRandom = Math.random;
      const queue = [...randomValues];

      Math.random = () => {
        const nextValue = queue.shift() ?? originalRandom();

        if (queue.length === 0) {
          Math.random = originalRandom;
        }

        return nextValue;
      };
    },
    dice.map((die) => (die - 0.5) / 6)
  );
  await page.getByRole('button', { name: buttonName, exact: true }).click();
}

test('assisted combat tracker starts combat and supports manual rule adjustments', async () => {
  const page = await openApp('/combat');

  await page.getByRole('textbox', { name: 'Opponent name' }).fill('Cave Imp');
  await page.getByRole('spinbutton', { name: 'Health' }).fill('8');
  await page.getByRole('spinbutton', { name: 'speed' }).fill('1');
  await page.getByRole('spinbutton', { name: 'brawn' }).fill('2');
  await page.getByRole('spinbutton', { name: 'armour' }).fill('2');
  await page
    .getByRole('textbox', { name: 'Custom combat rules' })
    .fill('If the imp rolls a 1 or 2, the hero loses 1 health.');
  await page.getByRole('button', { name: 'Start combat' }).click();

  await expectTextVisible('Round 1');
  await expectTextVisible('Cave Imp');
  await expect
    .poll(
      async () =>
        await page.getByRole('textbox', { name: 'Custom rules and reminders' }).inputValue()
    )
    .toBe('If the imp rolls a 1 or 2, the hero loses 1 health.');

  const heroSpeedModifierInput = page.getByRole('spinbutton', {
    name: 'Hero temporary speed modifier'
  });

  await heroSpeedModifierInput.fill('2');
  await expect.poll(async () => await heroSpeedModifierInput.inputValue()).toBe('2');

  const heroEffectiveSpeed = page
    .locator('.attribute-modifiers article')
    .filter({ has: heroSpeedModifierInput })
    .locator('header strong');

  await expect.poll(async () => ((await heroEffectiveSpeed.textContent()) ?? '').trim()).toBe('2');

  const heroArmourModifierInput = page.getByRole('spinbutton', {
    name: 'Hero temporary armour modifier'
  });

  await heroArmourModifierInput.fill('1');
  await expect.poll(async () => await heroArmourModifierInput.inputValue()).toBe('1');

  await page.getByRole('spinbutton', { name: 'Hero current health' }).fill('29');
  await expectBannerToContain('29/30');

  await page.getByRole('button', { name: 'Roll hero speed dice' }).click();
  await page.getByRole('button', { name: 'Roll opponent speed dice' }).click();
  await page.getByRole('button', { name: 'Roll damage die', exact: true }).click();
  const heroFirstDie = await validDieValue(page, 'hero speed die 1');
  const opponentFirstDie = await validDieValue(page, 'opponent speed die 1');
  const opponentSecondDie = await validDieValue(page, 'opponent speed die 2');
  let heroSecondDie = await rerollUntilChanged(page, 'hero speed die 2');
  const heroSpeedTotalFor = (secondDie: string): number =>
    Number(heroFirstDie) + Number(secondDie) + 2;
  const opponentSpeedTotal = Number(opponentFirstDie) + Number(opponentSecondDie) + 1;

  // A stand-off deals no damage, so reroll once more to guarantee a winner for the armour checks.
  if (heroSpeedTotalFor(heroSecondDie) === opponentSpeedTotal) {
    heroSecondDie = await rerollUntilChanged(page, 'hero speed die 2');
  }

  const heroSpeedTotal = heroSpeedTotalFor(heroSecondDie);
  const damageDie = await validDieValue(page, 'damage die');

  const logCountBeforeFreeDie = await page.locator('.log-list article').count();

  await page.getByRole('button', { name: 'Roll free d6', exact: true }).click();

  await expect
    .poll(async () => {
      const freeDie = Number(await dieValue(page, 'free d6'));
      return Number.isInteger(freeDie) && freeDie >= 1 && freeDie <= 6;
    })
    .toBe(true);
  await expect
    .poll(async () => await page.locator('.log-list article').count())
    .toBe(logCountBeforeFreeDie);
  await expectBannerToContain('29/30');
  await expect
    .poll(async () => await dieValue(page, 'opponent speed die 1'))
    .toBe(opponentFirstDie);
  await expect
    .poll(async () => await dieValue(page, 'opponent speed die 2'))
    .toBe(opponentSecondDie);

  await page.getByRole('button', { name: 'Resolve base round' }).click();

  await expectTextVisible(`Hero speed ${heroFirstDie} + ${heroSecondDie} = ${heroSpeedTotal} ·`);
  await expectTextVisible(
    `Opponent speed ${opponentFirstDie} + ${opponentSecondDie} = ${opponentSpeedTotal}`
  );

  // Hero: brawn 0, magic 0, armour 0 + 1 modifier. Cave Imp: brawn 2, armour 2.
  const heroWins = heroSpeedTotal > opponentSpeedTotal;
  const damageScore = Number(damageDie) + (heroWins ? 0 : 2);
  const damageAfterArmour = Math.max(0, damageScore - (heroWins ? 2 : 1));

  await expectTextVisible(
    `Damage die ${damageDie} · score ${damageScore} · after armour ${damageAfterArmour}`
  );

  if (heroWins) {
    await expect
      .poll(
        async () =>
          await page.getByRole('spinbutton', { name: 'Opponent current health' }).inputValue()
      )
      .toBe(String(8 - damageAfterArmour));
  } else {
    await expectBannerToContain(`${29 - damageAfterArmour}/30`);
  }

  await expect.poll(async () => await page.locator('.log-list article').count()).toBeGreaterThan(0);

  await page.getByRole('button', { name: 'End combat' }).click();

  await expectBannerToContain('30/30');
  await expectTextVisible('Start combat');
});

test('combat use consumes a backpack consumable globally', async () => {
  const page = await openApp('/backpack');

  await addConsumableBackpackItem(page, 'Battle Tonic', '2');
  await page.getByRole('link', { name: 'Combat' }).click();
  await page.getByRole('textbox', { name: 'Opponent name' }).fill('Cave Imp');
  await page.getByRole('button', { name: 'Start combat' }).click();

  await page.getByRole('button', { name: 'Use Battle Tonic' }).click();
  await expectTextVisible('consumable · 1 use');

  await page.getByRole('link', { name: 'Backpack' }).click();
  await expectTextVisible('Battle Tonic');
  await expectTextVisible('consumable · 1 use');
});

test('terminal combat results lock mutations until combat ends', async () => {
  const page = await openApp('/combat');

  await page.getByRole('textbox', { name: 'Opponent name' }).fill('Cave Imp');
  await page.getByRole('button', { name: 'Start combat' }).click();
  await page.getByRole('spinbutton', { name: 'Opponent current health' }).fill('0');

  await expectTextVisible('Hero victory');
  await expect
    .poll(
      async () => await page.getByRole('spinbutton', { name: 'Hero current health' }).isDisabled()
    )
    .toBe(true);
  await expect
    .poll(async () =>
      page.getByRole('spinbutton', { name: 'Hero temporary speed modifier' }).isDisabled()
    )
    .toBe(true);
  await expect
    .poll(async () => await page.getByRole('button', { name: 'Roll hero speed dice' }).isDisabled())
    .toBe(true);
  await expect.poll(async () => dieButton(page, 'damage die').isDisabled()).toBe(true);
  await expect
    .poll(async () => await page.getByRole('button', { name: 'Resolve base round' }).isDisabled())
    .toBe(true);
  await expect
    .poll(async () =>
      page.getByRole('textbox', { name: 'Custom rules and reminders' }).isDisabled()
    )
    .toBe(true);
  await expect
    .poll(async () => await page.getByRole('button', { name: 'End combat' }).isDisabled())
    .toBe(false);

  await page.getByRole('button', { name: 'End combat' }).click();

  await expectTextVisible('Start combat');
});

test('undo last round restores the displayed health and round number and disables the button', async () => {
  const page = await openApp('/combat');
  const roundHeading = page.locator('.combat-heading h2');
  const roundHeadingText = async (): Promise<string> =>
    ((await roundHeading.textContent()) ?? '').trim();
  const undoButton = page.getByRole('button', { name: 'Undo last round' });

  await page.getByRole('textbox', { name: 'Opponent name' }).fill('Ogre');
  await page.getByRole('spinbutton', { name: 'Health' }).fill('10');
  await page.getByRole('spinbutton', { name: 'brawn' }).fill('5');
  await page.getByRole('button', { name: 'Start combat' }).click();

  await expect.poll(roundHeadingText).toBe('Round 1');
  await expectBannerToContain('30/30');

  // Opponent wins on speed (2 vs 12) and deals damage die 3 + brawn 5 = 8 to the hero.
  await rollChosenDice(page, 'Roll hero speed dice', [1, 1]);
  await rollChosenDice(page, 'Roll opponent speed dice', [6, 6]);
  await rollChosenDice(page, 'Roll damage die', [3]);
  await expect.poll(async () => await dieValue(page, 'hero speed die 1')).toBe('1');
  await expect.poll(async () => await dieValue(page, 'hero speed die 2')).toBe('1');
  await expect.poll(async () => await dieValue(page, 'opponent speed die 1')).toBe('6');
  await expect.poll(async () => await dieValue(page, 'opponent speed die 2')).toBe('6');
  await expect.poll(async () => await dieValue(page, 'damage die')).toBe('3');

  await page.getByRole('button', { name: 'Resolve base round' }).click();

  await expectBannerToContain('22/30');
  await expect.poll(roundHeadingText).toBe('Round 2');

  await expect.poll(async () => await undoButton.count()).toBe(1);
  await undoButton.click();

  await expectBannerToContain('30/30');
  await expect
    .poll(
      async () => await page.getByRole('spinbutton', { name: 'Hero current health' }).inputValue()
    )
    .toBe('30');
  await expect
    .poll(
      async () =>
        await page.getByRole('spinbutton', { name: 'Opponent current health' }).inputValue()
    )
    .toBe('10');
  await expect.poll(roundHeadingText).toBe('Round 1');
  await expect.poll(async () => await undoButton.isDisabled()).toBe(true);
});

test('ability checklist keeps duplicate item sources separate across rounds and navigation', async () => {
  const page = await openApp('/equipment');

  await addEquipmentItemWithAbility(page, 'main hand', 'Charm Ring', 'charm', 'Charm mo');
  await addEquipmentItemWithAbility(page, 'left hand', 'Charm Wand', 'charm', 'Charm mo');
  await page.getByRole('link', { name: 'Combat' }).click();
  await page.getByRole('textbox', { name: 'Opponent name' }).fill('Cave Imp');
  await page.getByRole('button', { name: 'Start combat' }).click();

  const ringCharm = page.getByRole('checkbox', { name: /Charm\s+From:\s+Charm Ring/ });
  const wandCharm = page.getByRole('checkbox', { name: /Charm\s+From:\s+Charm Wand/ });

  await expect.poll(async () => await ringCharm.count()).toBe(1);
  await expect.poll(async () => await wandCharm.count()).toBe(1);
  await ringCharm.check();
  await expect.poll(async () => await ringCharm.isChecked()).toBe(true);
  await expect.poll(async () => await wandCharm.isChecked()).toBe(false);

  await page.getByRole('button', { name: 'Roll hero speed dice' }).click();
  await page.getByRole('button', { name: 'Roll opponent speed dice' }).click();
  await page.getByRole('button', { name: 'Roll damage die', exact: true }).click();
  await page.getByRole('button', { name: 'Resolve base round' }).click();
  await expect.poll(async () => await ringCharm.isChecked()).toBe(true);

  await page.getByRole('link', { name: 'Character' }).click();
  await page.getByRole('link', { name: 'Combat' }).click();
  await expect.poll(async () => await ringCharm.isChecked()).toBe(true);
  await expect.poll(async () => await wandCharm.isChecked()).toBe(false);
});

test('ability checklist groups ordinary ability origins into one item', async () => {
  const page = await openApp('/equipment');

  await addEquipmentItemWithAbility(page, 'main hand', 'Dodge Ring', 'dodge', 'Dodge co');
  await addEquipmentItemWithAbility(page, 'left hand', 'Dodge Wand', 'dodge', 'Dodge co');
  await page.getByRole('link', { name: 'Combat' }).click();
  await page.getByRole('textbox', { name: 'Opponent name' }).fill('Cave Imp');
  await page.getByRole('button', { name: 'Start combat' }).click();

  const dodge = page.getByRole('checkbox', {
    name: /Dodge\s+From:\s+Dodge Ring,\s+Dodge Wand/
  });

  await expect.poll(async () => await dodge.count()).toBe(1);
  await expect
    .poll(async () => await page.getByRole('checkbox', { name: /Dodge/ }).count())
    .toBe(1);
  await dodge.check();
  await expect.poll(async () => await dodge.isChecked()).toBe(true);
});

test('hero abilities appear in the glossary, combat checklist, and survive remount', async () => {
  const page = await openApp('/abilities');

  await page.getByRole('searchbox', { name: 'Search hero abilities' }).fill('prophecy');
  await page.getByRole('button', { name: 'Add Prophecy as hero ability' }).click();

  const activeAbilities = page.locator('.card').filter({ hasText: 'Active Sheet Abilities' });
  await expect.poll(async () => await activeAbilities.getByText('From: Hero').count()).toBe(1);

  await page.getByRole('link', { name: 'Combat' }).click();
  await page.getByRole('textbox', { name: 'Opponent name' }).fill('Cave Imp');
  await page.getByRole('button', { name: 'Start combat' }).click();

  const prophecy = page.getByRole('checkbox', { name: /Prophecy\s+From:\s+Hero/ });
  await expect.poll(async () => await prophecy.count()).toBe(1);
  await prophecy.check();

  await page.getByRole('link', { name: 'Character' }).click();
  await page.getByRole('link', { name: 'Combat' }).click();
  await expect.poll(async () => await prophecy.isChecked()).toBe(true);

  const reopenedPage = await reopenApp('/abilities');
  const reopenedActiveAbilities = reopenedPage
    .locator('.card')
    .filter({ hasText: 'Active Sheet Abilities' });
  await expect
    .poll(async () => await reopenedActiveAbilities.getByText('From: Hero').count())
    .toBe(1);

  await reopenedPage.getByRole('button', { name: 'Remove Prophecy hero ability' }).click();
  await expect
    .poll(async () => await reopenedActiveAbilities.getByText('From: Hero').count())
    .toBe(0);
});

test('passive abilities appear as a reference without checklist controls', async () => {
  const page = await openApp('/equipment');

  await addEquipmentItemWithAbility(page, 'main hand', 'Barbed Cloak', 'barbs', 'Barbs pa');
  await page.getByRole('link', { name: 'Combat' }).click();
  await page.getByRole('textbox', { name: 'Opponent name' }).fill('Cave Imp');
  await page.getByRole('button', { name: 'Start combat' }).click();

  const passiveSection = page
    .getByRole('heading', { name: 'Passive ability', exact: true })
    .locator('..');

  await expect
    .poll(async () => await passiveSection.getByText('Barbs', { exact: true }).count())
    .toBe(1);
  await expect
    .poll(async () => await passiveSection.getByText('From: Barbed Cloak', { exact: true }).count())
    .toBe(1);
  await expect.poll(async () => await passiveSection.getByRole('checkbox').count()).toBe(0);
  await expect.poll(async () => await passiveSection.getByRole('button').count()).toBe(0);
});

async function addEquipmentItemWithAbility(
  page: Page,
  slotLabel: string,
  itemName: string,
  abilitySearch: string,
  abilityOptionName: string
): Promise<void> {
  const dialog = page.getByRole('dialog', { name: slotLabel });

  await page.getByRole('button', { name: `Add item to ${slotLabel}` }).click();
  await dialog.waitFor();
  await dialog.getByRole('textbox', { name: 'Name' }).fill(itemName);
  await dialog.getByRole('searchbox', { name: 'Abilities' }).fill(abilitySearch);
  await dialog.getByRole('button', { name: abilityOptionName, exact: true }).click();
  await dialog.getByRole('button', { name: 'Save Item' }).click();
}

async function addConsumableBackpackItem(page: Page, name: string, uses: string): Promise<void> {
  const dialog = page.getByRole('dialog', { name: 'Add Backpack Item' });

  await page.getByRole('button', { name: 'Add to backpack' }).click();
  await dialog.waitFor();
  await dialog.getByRole('textbox', { name: 'Name' }).fill(name);
  await dialog.getByRole('spinbutton', { name: 'Uses' }).fill(uses);
  await dialog.getByRole('button', { name: 'Save Item' }).click();
}
