import { AbilityDefinition } from '../../models/hero.models';

export const GENERATED_ABILITIES: AbilityDefinition[] = [
  {
    id: 'acid',
    name: 'Acid',
    type: 'mo',
    summary:
      'Add 1 to the result of each die you roll for your damage score, for the duration of the combat.',
    rulesText:
      'Add 1 to the result of each die you roll for your damage score, for the duration of the combat. (Note: if you have multiple items with acid, you can still only add 1 to the result.)'
  },
  {
    id: 'ashes',
    name: 'Ashes',
    type: 'sp',
    summary: 'Use at the start of combat to surround yourself with holy ashes.',
    rulesText:
      'Use at the start of combat to surround yourself with holy ashes. This increases your armour by 1 for the duration of the combat.'
  },
  {
    id: 'atonement',
    name: 'Atonement',
    type: 'mo',
    summary:
      'Use at the end of a combat round to heal yourself and an ally for the total passive damage inflicted on an opponent in that round, from bleed, barbs, disease, fire aura, thorns and venom.',
    rulesText:
      'Use at the end of a combat round to heal yourself and an ally for the total passive damage inflicted on an opponent in that round, from bleed, barbs, disease, fire aura, thorns and venom. You can only use atonement once per combat.',
    usageLimit: 'You can only use atonement once per combat.'
  },
  {
    id: 'back-draft',
    name: 'Back draft',
    type: 'co',
    summary:
      'When your opponent’s damage score causes health damage, you can immediately retaliate by inflicting 2 damage dice back to them, ignoring armour.',
    rulesText:
      'When your opponent’s damage score causes health damage, you can immediately retaliate by inflicting 2 damage dice back to them, ignoring armour. You can only use back draft once per combat.',
    usageLimit: 'You can only use back draft once per combat.'
  },
  {
    id: 'backstab',
    name: 'Backstab',
    type: 'co',
    summary:
      'If you or an ally play an immobilise, knockdown, stun or webbed ability in combat, you may automatically backstab the affected opponent, inflicting 2 damage dice, ignoring armour.',
    rulesText:
      '(requires a dagger in the main or left hand) If you or an ally play an immobilise, knockdown, stun or webbed ability in combat, you may automatically backstab the affected opponent, inflicting 2 damage dice, ignoring armour. If you have won the round, you can still roll for a damage score as normal.',
    requirements: ['A dagger in the main or left hand']
  },
  {
    id: 'barbs',
    name: 'Barbs',
    type: 'pa',
    summary:
      'You automatically inflict 1 damage to all of your opponents, at the end of every combat round.',
    rulesText:
      'You automatically inflict 1 damage to all of your opponents, at the end of every combat round. This ability ignores armour.'
  },
  {
    id: 'beguile',
    name: 'Beguile',
    type: 'mo',
    summary:
      'You may use one of your speed abilities twice in the same combat, even if its description states it can only be used once.',
    rulesText:
      'You may use one of your speed abilities twice in the same combat, even if its description states it can only be used once.'
  },
  {
    id: 'bleed',
    name: 'Bleed',
    type: 'pa',
    summary:
      'If your damage dice/damage score causes health damage to your opponent, they continue to take a further point of damage at the end of each combat round.',
    rulesText:
      'If your damage dice/damage score causes health damage to your opponent, they continue to take a further point of damage at the end of each combat round. This damage ignores armour.'
  },
  {
    id: 'bless',
    name: 'Bless',
    type: 'mo',
    summary:
      'This ability can be cast at any time on yourself or an ally to heal 6 health and increase one attribute (magic or brawn) by 1 for the remainder of the combat.',
    rulesText:
      'This ability can be cast at any time on yourself or an ally to heal 6 health and increase one attribute (magic or brawn) by 1 for the remainder of the combat. Bless can only be used once per combat.',
    usageLimit: 'Bless can only be used once per combat.'
  },
  {
    id: 'blessed-blades',
    name: 'Blessed blades',
    type: 'mo',
    summary:
      'You can heal yourself any time in a combat for the total brawn modifier of your two weapons.',
    rulesText:
      '(requires a sword in the main hand and left hand.) You can heal yourself any time in a combat for the total brawn modifier of your two weapons. You can only use blessed blades once per combat.',
    requirements: ['A sword in the main hand and left hand.'],
    usageLimit: 'You can only use blessed blades once per combat.'
  },
  {
    id: 'blind',
    name: 'Blind',
    type: 'sp',
    summary: '(see Webbed).',
    rulesText: '(see Webbed). You can only use blind once per combat.',
    usageLimit: 'You can only use blind once per combat.',
    linkedAbilityNames: ['Webbed']
  },
  {
    id: 'blind-strike',
    name: 'Blind strike',
    type: 'co',
    summary:
      'If you or an ally play an immobilise, knockdown, stun or webbed ability, you can immediately inflict 2 damage dice to the affected opponent, ignoring armour.',
    rulesText:
      'If you or an ally play an immobilise, knockdown, stun or webbed ability, you can immediately inflict 2 damage dice to the affected opponent, ignoring armour. If you have won the round, you can still roll for a damage score as normal. This ability can only be used once per combat. (Note: a thief cannot use backstab and blind strike in the same combat round.)',
    usageLimit: 'This ability can only be used once per combat.'
  },
  {
    id: 'blink',
    name: 'Blink',
    type: 'co',
    summary: '(see Dodge).',
    rulesText: '(see Dodge). You can only use blink once per combat.',
    usageLimit: 'You can only use blink once per combat.',
    linkedAbilityNames: ['Dodge']
  },
  {
    id: 'blood-hail',
    name: 'Blood hail',
    type: 'co',
    summary:
      'Instead of rolling for a damage score after winning a round, you can use blood hail to shower your enemies with arrows.',
    rulesText:
      'Instead of rolling for a damage score after winning a round, you can use blood hail to shower your enemies with arrows. Roll 2 damage dice and apply the result to each of your opponents, ignoring their armour. If any opponent is already inflicted with bleed from a previous round, then they take an extra 4 damage.'
  },
  {
    id: 'blood-thief',
    name: 'Blood thief',
    type: 'mo',
    summary:
      'For every you roll for your damage score/damage dice, you may instantly restore 4 health.',
    rulesText:
      'For every you roll for your damage score/damage dice, you may instantly restore 4 health. This cannot take you above your starting health.'
  },
  {
    id: 'blood-sworn-set',
    name: 'Blood-sworn set',
    type: 'mo',
    summary:
      'If your hero is wearing all three items from the blood-sworn set (head, gloves and chest) then you may use the blood-sworn ability.',
    rulesText:
      'If your hero is wearing all three items from the blood-sworn set (head, gloves and chest) then you may use the blood-sworn ability. This allows you to sacrifice 4 health to use an ability that you haven’t already used. This ability will not count towards your quota of hexed abilities. You can use blood-sworn as many times as you wish, losing 4 health each time.'
  },
  {
    id: 'bright-spark',
    name: 'Bright spark',
    type: 'mo',
    summary:
      'Your powers are amplified, allowing you to re-roll any dice for your damage score for the duration of the combat.',
    rulesText:
      'Your powers are amplified, allowing you to re-roll any dice for your damage score for the duration of the combat. You must accept the result of the re-rolled dice.'
  },
  {
    id: 'call-of-nature-set',
    name: 'Call of nature set',
    type: 'set',
    summary:
      'If your hero is equipped with both items from the call of nature set (ring and gloves), then you can use the wild child ability.',
    rulesText:
      'If your hero is equipped with both items from the call of nature set (ring and gloves), then you can use the wild child ability. (see Wild Child.)',
    linkedAbilityNames: ['Wild Child']
  },
  {
    id: 'cauterise',
    name: 'Cauterise',
    type: 'mo',
    summary:
      'This ability can be used any time in combat to remove all venom, bleed and disease effects that your hero is currently inflicted with.',
    rulesText:
      'This ability can be used any time in combat to remove all venom, bleed and disease effects that your hero is currently inflicted with. You can only use it once in combat – and once used, your hero is again susceptible to these effects.'
  },
  {
    id: 'channel',
    name: 'Channel',
    type: 'mo',
    summary: 'Sacrifice 2 magic to increase your damage score by 4 for one round.',
    rulesText:
      'Sacrifice 2 magic to increase your damage score by 4 for one round. You can use this ability once for each item with the channel ability. At the end of the combat, your magic is restored to full.'
  },
  {
    id: 'charge',
    name: 'Charge',
    type: 'sp',
    summary: 'In the first round of combat, you may increase your speed by 2.',
    rulesText: 'In the first round of combat, you may increase your speed by 2.'
  },
  {
    id: 'charm',
    name: 'Charm',
    type: 'mo',
    summary: 'You may re-roll one of your hero’s dice any time during a combat.',
    rulesText:
      'You may re-roll one of your hero’s dice any time during a combat. You must accept the result of the second roll. If you have multiple items with the charm ability, each one gives you a re-roll. Each charm can only be used once per combat.',
    usageLimit: 'Each charm can only be used once per combat.'
  },
  {
    id: 'charm-offensive',
    name: 'Charm offensive',
    type: 'co',
    summary:
      'For each item with the charm ability that your hero is wearing, you can add 2 to your damage score.',
    rulesText:
      'For each item with the charm ability that your hero is wearing, you can add 2 to your damage score. (If you had four items with charm, you could add 8 to your damage score.) You can only use charm offensive once per combat.',
    usageLimit: 'You can only use charm offensive once per combat.'
  },
  {
    id: 'cistenes-chattels-set',
    name: 'Cistene’s chattels set',
    type: 'set',
    summary:
      'If your hero is equipped with both items from the Cistene’s chattels set (necklace and spell book), then you can use the miracle ability.',
    rulesText:
      'If your hero is equipped with both items from the Cistene’s chattels set (necklace and spell book), then you can use the miracle ability. (see Miracle.)',
    linkedAbilityNames: ['Miracle']
  },
  {
    id: 'cleave',
    name: 'Cleave',
    type: 'co',
    summary: 'Instead of rolling for a damage score, you can use cleave.',
    rulesText:
      'Instead of rolling for a damage score, you can use cleave. Roll 1 damage die and apply the result to each of your opponents, ignoring their armour. You can only use cleave once per combat.',
    usageLimit: 'You can only use cleave once per combat.'
  },
  {
    id: 'command',
    name: 'Command',
    type: 'co',
    summary:
      'When an opponent wins a combat round, use command to instantly halt their attack, allowing you to roll for damage instead (as if you had won the combat round).',
    rulesText:
      'When an opponent wins a combat round, use command to instantly halt their attack, allowing you to roll for damage instead (as if you had won the combat round). This ability can only be used once per combat.',
    usageLimit: 'This ability can only be used once per combat.'
  },
  {
    id: 'compulsion',
    name: 'Compulsion',
    type: 'co',
    summary: 'You can use compulsion to roll an extra die when determining your damage score.',
    rulesText:
      'You can use compulsion to roll an extra die when determining your damage score. However, you must lower your speed by 2 for the next combat round. This ability can only be used once per combat.',
    usageLimit: 'This ability can only be used once per combat.'
  },
  {
    id: 'confound',
    name: 'Confound',
    type: 'co',
    summary:
      'Use confound to avoid taking damage from your opponent when they have won a combat round.',
    rulesText:
      'Use confound to avoid taking damage from your opponent when they have won a combat round. It also inflicts 1 damage die back to them, ignoring armour, and lowers their brawn and magic score by 1 for the remainder of the combat. Confound can only be used once per combat.',
    usageLimit: 'Confound can only be used once per combat.'
  },
  {
    id: 'constrictor',
    name: 'Constrictor',
    type: 'sp',
    summary: '(see Webbed).',
    rulesText: '(see Webbed). You can only use constrictor once per combat.',
    usageLimit: 'You can only use constrictor once per combat.',
    linkedAbilityNames: ['Webbed']
  },
  {
    id: 'convulsions',
    name: 'Convulsions',
    type: 'pa',
    summary:
      'If your damage score causes health damage to your opponent, they automatically suffer convulsions.',
    rulesText:
      'If your damage score causes health damage to your opponent, they automatically suffer convulsions. In all future combat rounds, the affected opponent will lose the combat round if they roll a double for attack speed – even if their result is higher.'
  },
  {
    id: 'corrode',
    name: 'Corrode',
    type: 'co',
    summary:
      'If your damage score causes health damage to your opponent, you can also cast corrode.',
    rulesText:
      'If your damage score causes health damage to your opponent, you can also cast corrode. This lowers the same opponent’s armour by 2 for the remainder of the combat.'
  },
  {
    id: 'counter',
    name: 'Counter',
    type: 'co',
    summary:
      'If your opponent wins a combat round you can use counter to lower your opponent’s damage score by 2 and inflict 1 damage die back to them, ignoring armour.',
    rulesText:
      'If your opponent wins a combat round you can use counter to lower your opponent’s damage score by 2 and inflict 1 damage die back to them, ignoring armour. This ability can only be used once per combat.',
    usageLimit: 'This ability can only be used once per combat.'
  },
  {
    id: 'coup-de-grace',
    name: 'Coup de grace',
    type: 'pa',
    summary:
      'When an opponent is reduced to 10 health or less, you can immediately use coup de grace to reduce them to zero health.',
    rulesText:
      'When an opponent is reduced to 10 health or less, you can immediately use coup de grace to reduce them to zero health. You can only use coup de grace once per combat.',
    usageLimit: 'You can only use coup de grace once per combat.'
  },
  {
    id: 'crawlers',
    name: 'Crawlers',
    type: 'sp',
    summary:
      'Cover your opponent in creepy-crawlies, forcing them to itch and scratch their way through the combat.',
    rulesText:
      'Cover your opponent in creepy-crawlies, forcing them to itch and scratch their way through the combat. This lowers their speed by 1 for two combat rounds. Crawlers can only be used once per combat.',
    usageLimit: 'Crawlers can only be used once per combat.'
  },
  {
    id: 'critical-strike',
    name: 'Critical strike',
    type: 'mo',
    summary: 'Change the result of all dice you have rolled for damage to a .',
    rulesText:
      'Change the result of all dice you have rolled for damage to a . You can only use this ability once per combat.',
    usageLimit: 'You can only use this ability once per combat.'
  },
  {
    id: 'cruel-twist',
    name: 'Cruel twist',
    type: 'mo',
    summary:
      'If you get a result when rolling for your damage score, you can use cruel twist to roll an extra die for damage.',
    rulesText:
      'If you get a result when rolling for your damage score, you can use cruel twist to roll an extra die for damage. This ability can only be used once per combat.',
    usageLimit: 'This ability can only be used once per combat.'
  },
  {
    id: 'cunning',
    name: 'Cunning',
    type: 'mo',
    summary: 'You may raise your brawn score by 3 for one combat round.',
    rulesText:
      'You may raise your brawn score by 3 for one combat round. You can only use cunning once per combat.',
    usageLimit: 'You can only use cunning once per combat.'
  },
  {
    id: 'curse',
    name: 'Curse',
    type: 'sp',
    summary: '(see Webbed).',
    rulesText: '(see Webbed). You can only use curse once per combat.',
    usageLimit: 'You can only use curse once per combat.',
    linkedAbilityNames: ['Webbed']
  },
  {
    id: 'cutpurse',
    name: 'Cutpurse',
    type: 'pa',
    summary:
      'Each time you successfully complete a combat, roll a die to discover what item you find: or A purse containing 20 gold crowns.',
    rulesText:
      'Each time you successfully complete a combat, roll a die to discover what item you find: or A purse containing 20 gold crowns. or An elixir of invisibility (1 use – backpack item. Grants the ability: vanish). or A flask of healing (1 use – backpack item. Use any time in combat to restore 6 health).'
  },
  {
    id: 'dark-pact',
    name: 'Dark pact',
    type: 'co',
    summary:
      'Sacrifice 4 health to charge your strike with shadow energy, increasing your damage score by 4.',
    rulesText:
      'Sacrifice 4 health to charge your strike with shadow energy, increasing your damage score by 4. This ability can only be used once per combat.',
    usageLimit: 'This ability can only be used once per combat.'
  },
  {
    id: 'deceive',
    name: 'Deceive',
    type: 'mo',
    summary: '(see Trickster).',
    rulesText: '(see Trickster). You can only use deceive once per combat.',
    usageLimit: 'You can only use deceive once per combat.',
    linkedAbilityNames: ['Trickster']
  },
  {
    id: 'deep-wound',
    name: 'Deep wound',
    type: 'co',
    summary: 'You can use this ability to roll an extra die when determining your damage score.',
    rulesText:
      'You can use this ability to roll an extra die when determining your damage score. You can only use this ability once per combat.',
    usageLimit: 'You can only use this ability once per combat.'
  },
  {
    id: 'defender',
    name: 'Defender',
    type: 'pa',
    summary:
      'You may use this ability any time in a team battle (as a support or attack hero), to take the damage that would normally have been inflicted to an ally and apply it to yourself (armour can be used as normal, if appropria',
    rulesText:
      'You may use this ability any time in a team battle (as a support or attack hero), to take the damage that would normally have been inflicted to an ally and apply it to yourself (armour can be used as normal, if appropriate to the type of damage). Defender can only be used once per combat.',
    usageLimit: 'Defender can only be used once per combat.'
  },
  {
    id: 'deflect',
    name: 'Deflect',
    type: 'co',
    summary: '(see Overpower).',
    rulesText: '(see Overpower). You can only use deflect once per combat.',
    usageLimit: 'You can only use deflect once per combat.',
    linkedAbilityNames: ['Overpower']
  },
  {
    id: 'demon-claws',
    name: 'Demon claws',
    type: 'pa',
    summary:
      'For every double that you roll (before or after a re-roll), your hero automatically inflicts 4 damage to their opponent.',
    rulesText:
      'For every double that you roll (before or after a re-roll), your hero automatically inflicts 4 damage to their opponent. This ability ignores armour.'
  },
  {
    id: 'demon-spines',
    name: 'Demon spines',
    type: 'co',
    summary: '(see Retaliation).',
    rulesText: '(see Retaliation). You can only use demon spines once per combat.',
    usageLimit: 'You can only use demon spines once per combat.',
    linkedAbilityNames: ['Retaliation']
  },
  {
    id: 'dirge',
    name: 'Dirge',
    type: 'co',
    summary:
      'Use this ability to stop your opponent rolling for damage when they have won a round.',
    rulesText:
      'Use this ability to stop your opponent rolling for damage when they have won a round. You can only use dirge once per combat.',
    usageLimit: 'You can only use dirge once per combat.'
  },
  {
    id: 'disease',
    name: 'Disease',
    type: 'pa',
    summary:
      'If your damage dice/damage score causes health damage to your opponent, they continue to take 2 points of damage at the end of each combat round.',
    rulesText:
      'If your damage dice/damage score causes health damage to your opponent, they continue to take 2 points of damage at the end of each combat round. This damage ignores armour.'
  },
  {
    id: 'disrupt',
    name: 'Disrupt',
    type: 'co',
    summary:
      'If your damage score causes health damage to your opponent, you can also cast disrupt.',
    rulesText:
      'If your damage score causes health damage to your opponent, you can also cast disrupt. This lowers your opponent’s magic by 3 for the remainder of the combat.'
  },
  {
    id: 'dodge',
    name: 'Dodge',
    type: 'co',
    summary:
      'Use this ability when you have lost a combat round, to avoid taking damage from your opponent’s damage score.',
    rulesText:
      'Use this ability when you have lost a combat round, to avoid taking damage from your opponent’s damage score.'
  },
  {
    id: 'dominate',
    name: 'Dominate',
    type: 'mo',
    summary: 'Change the result of one die you roll for damage to a .',
    rulesText:
      'Change the result of one die you roll for damage to a . You can only use this ability once per combat.',
    usageLimit: 'You can only use this ability once per combat.'
  },
  {
    id: 'doom',
    name: 'Doom',
    type: 'co',
    summary:
      'If your damage score causes health damage to your opponent, you can also curse them with the sigil of doom.',
    rulesText:
      'If your damage score causes health damage to your opponent, you can also curse them with the sigil of doom. This lowers their armour, brawn and magic by 1 for the remainder of the combat.'
  },
  {
    id: 'double-punch',
    name: 'Double punch',
    type: 'co',
    summary:
      'Use this ability instead of rolling for a damage score, to automatically inflict 2 damage dice plus the total brawn modifier of your two weapons to a single opponent.',
    rulesText:
      '(requires a dagger in the main hand and left hand.) Use this ability instead of rolling for a damage score, to automatically inflict 2 damage dice plus the total brawn modifier of your two weapons to a single opponent. This ability ignores armour. You can only use double punch once per combat.',
    requirements: ['A dagger in the main hand and left hand.'],
    usageLimit: 'You can only use double punch once per combat.'
  },
  {
    id: 'evade',
    name: 'Evade',
    type: 'co',
    summary: '(see Dodge).',
    rulesText: '(see Dodge). You can only use evade once per combat.',
    usageLimit: 'You can only use evade once per combat.',
    linkedAbilityNames: ['Dodge']
  },
  {
    id: 'exploit',
    name: 'Exploit',
    type: 'pa',
    summary:
      'For each result your opponent gets when rolling for attack speed, you automatically inflict 1 damage back to them, ignoring armour.',
    rulesText:
      'For each result your opponent gets when rolling for attack speed, you automatically inflict 1 damage back to them, ignoring armour.'
  },
  {
    id: 'faith',
    name: 'Faith',
    type: 'mo',
    summary: 'Each time you roll a double, you automatically heal 2 health.',
    rulesText:
      'Each time you roll a double, you automatically heal 2 health. This ability cannot take you above your starting health.'
  },
  {
    id: 'faith-and-duty-set',
    name: 'Faith and duty set',
    type: 'set',
    summary:
      'If your hero is equipped with both swords from the faith and duty set, then you can use the redemption ability.',
    rulesText:
      'If your hero is equipped with both swords from the faith and duty set, then you can use the redemption ability. (See redemption.)',
    linkedAbilityNames: ['Redemption']
  },
  {
    id: 'faithful-friend',
    name: 'Faithful friend',
    type: 'mo',
    summary:
      'Summon a faithful hound to your side, increasing your damage score by 2 for one combat round.',
    rulesText:
      'Summon a faithful hound to your side, increasing your damage score by 2 for one combat round. This ability can only be used once per combat.',
    usageLimit: 'This ability can only be used once per combat.'
  },
  {
    id: 'fatal-blow',
    name: 'Fatal blow',
    type: 'co',
    summary: 'Use fatal blow to ignore half of your opponent’s armour, rounding up.',
    rulesText:
      'Use fatal blow to ignore half of your opponent’s armour, rounding up. This ability can only be used once per combat.',
    usageLimit: 'This ability can only be used once per combat.'
  },
  {
    id: 'fear',
    name: 'Fear',
    type: 'mo',
    summary: 'Lowers your opponent’s damage score by 2 for one combat round.',
    rulesText:
      'Lowers your opponent’s damage score by 2 for one combat round. This ability can only be used once per combat.',
    usageLimit: 'This ability can only be used once per combat.'
  },
  {
    id: 'fearless',
    name: 'Fearless',
    type: 'sp',
    summary: 'Use this ability to raise your speed by 2 for one combat round.',
    rulesText:
      'Use this ability to raise your speed by 2 for one combat round. This ability can only be used once per combat.',
    usageLimit: 'This ability can only be used once per combat.'
  },
  {
    id: 'feint',
    name: 'Feint',
    type: 'mo',
    summary: 'You may reroll some or all of your dice, when rolling for attack speed.',
    rulesText:
      'You may reroll some or all of your dice, when rolling for attack speed. This ability can only be used once per combat.',
    usageLimit: 'This ability can only be used once per combat.'
  },
  {
    id: 'fiends-finest-set',
    name: 'Fiend’s finest set',
    type: 'set',
    summary:
      'If your hero is wearing both pieces of the night fiend set (gloves and hood), then you can use the exploit ability.',
    rulesText:
      'If your hero is wearing both pieces of the night fiend set (gloves and hood), then you can use the exploit ability. (see Exploit.)',
    linkedAbilityNames: ['Exploit']
  },
  {
    id: 'fiery-temper',
    name: 'Fiery temper',
    type: 'pa',
    summary: 'Keep a record of all results that your opponent rolls for damage.',
    rulesText:
      'Keep a record of all results that your opponent rolls for damage. For every two results your brawn is increased by 2. At the end of the combat, your brawn returns to normal.'
  },
  {
    id: 'finesse',
    name: 'Finesse',
    type: 'mo',
    summary: 'Use finesse to re-roll one die for damage, adding 2 to the result.',
    rulesText:
      'Use finesse to re-roll one die for damage, adding 2 to the result. This ability can only be used once per combat.',
    usageLimit: 'This ability can only be used once per combat.'
  },
  {
    id: 'fire-aura',
    name: 'Fire aura',
    type: 'pa',
    summary: 'You are surrounded by magical flames.',
    rulesText:
      'You are surrounded by magical flames. This automatically inflicts 1 damage to all of your opponents at the end of every combat round. This ability ignores armour.'
  },
  {
    id: 'fire-shield',
    name: 'Fire shield',
    type: 'pa',
    summary: 'Your fire shield will protect you from some opponents’ attacks.',
    rulesText:
      'Your fire shield will protect you from some opponents’ attacks. See combat descriptions for when you can use this ability.'
  },
  {
    id: 'flurry',
    name: 'Flurry',
    type: 'co',
    summary:
      'Instead of rolling for a damage score, you can use flurry to shower your enemies with daggers.',
    rulesText:
      'Instead of rolling for a damage score, you can use flurry to shower your enemies with daggers. Roll 1 damage die and apply the result to each of your opponents, ignoring their armour. You can only use flurry once per combat.',
    usageLimit: 'You can only use flurry once per combat.'
  },
  {
    id: 'focus',
    name: 'Focus',
    type: 'mo',
    summary: 'Use any time in combat to raise your magic score by 3 for one combat round.',
    rulesText:
      'Use any time in combat to raise your magic score by 3 for one combat round. You can only use this ability once per combat.',
    usageLimit: 'You can only use this ability once per combat.'
  },
  {
    id: 'focused-strike',
    name: 'Focused strike',
    type: 'co',
    summary:
      'Use focused strike to ignore your opponent’s armour and apply your full damage score to their health.',
    rulesText:
      '(requirement: fist or fist weapon in each hand.) Use focused strike to ignore your opponent’s armour and apply your full damage score to their health. This ability can only be used once per combat.',
    requirements: ['Ment: fist or fist weapon in each hand.'],
    usageLimit: 'This ability can only be used once per combat.'
  },
  {
    id: 'frostbite',
    name: 'Frostbite',
    type: 'co',
    summary:
      'If your damage score causes health damage to your opponent, you can also cast frostbite.',
    rulesText:
      'If your damage score causes health damage to your opponent, you can also cast frostbite. This lowers your opponent’s speed by 1 for the next two combat rounds. This ability can only be used once per combat.',
    usageLimit: 'This ability can only be used once per combat.'
  },
  {
    id: 'gorilla-rage',
    name: 'Gorilla rage',
    type: 'mo',
    summary: 'Each time you play a combat ability, roll a die.',
    rulesText:
      'Each time you play a combat ability, roll a die. On a result you may raise your brawn/magic by 1 for the duration of the combat.'
  },
  {
    id: 'gouge',
    name: 'Gouge',
    type: 'pa',
    summary: 'Increases the damage caused by the bleed ability by 1.',
    rulesText: 'Increases the damage caused by the bleed ability by 1.'
  },
  {
    id: 'greater-heal',
    name: 'Greater heal',
    type: 'mo',
    summary:
      'You can cast this spell any time in combat to automatically heal yourself or an ally for 8 health.',
    rulesText:
      'You can cast this spell any time in combat to automatically heal yourself or an ally for 8 health. This ability can only be used once per combat. If you have multiple items with the greater heal ability, each one can be used once to restore 8 health.',
    usageLimit: 'This ability can only be used once per combat.'
  },
  {
    id: 'gut-ripper',
    name: 'Gut ripper',
    type: 'mo',
    summary: '(see Critical strike).',
    rulesText: '(see Critical strike). You can only use gut ripper once per combat.',
    usageLimit: 'You can only use gut ripper once per combat.',
    linkedAbilityNames: ['Critical Strike']
  },
  {
    id: 'haste',
    name: 'Haste',
    type: 'sp',
    summary: 'You may roll an extra die to determine your attack speed for one round of combat.',
    rulesText:
      'You may roll an extra die to determine your attack speed for one round of combat. You may only use this ability once per combat.',
    usageLimit: 'You may only use this ability once per combat.'
  },
  {
    id: 'headshot',
    name: 'Headshot',
    type: 'pa',
    summary:
      'Once an opponent’s health is reduced to 5 or less you may automatically ‘headshot’ them, reducing their health to zero.',
    rulesText:
      'Once an opponent’s health is reduced to 5 or less you may automatically ‘headshot’ them, reducing their health to zero. You can only use headshot once per combat.',
    usageLimit: 'You can only use headshot once per combat.'
  },
  {
    id: 'heal',
    name: 'Heal',
    type: 'mo',
    summary:
      'You can cast this spell any time in combat to automatically heal yourself or an ally for 4 health.',
    rulesText:
      'You can cast this spell any time in combat to automatically heal yourself or an ally for 4 health. This ability can only be used once per combat. If you have multiple items with the heal ability, each one can be used once to restore 4 health.',
    usageLimit: 'This ability can only be used once per combat.'
  },
  {
    id: 'heartless',
    name: 'Heartless',
    type: 'mo',
    summary: 'You may raise your brawn or magic score by 2 for one combat round.',
    rulesText:
      'You may raise your brawn or magic score by 2 for one combat round. You can only use heartless once per combat.',
    usageLimit: 'You can only use heartless once per combat.'
  },
  {
    id: 'heavy-blow',
    name: 'Heavy blow',
    type: 'co',
    summary: '(see Deep wound).',
    rulesText: '(see Deep wound). You can only use heavy blow once per combat.',
    usageLimit: 'You can only use heavy blow once per combat.',
    linkedAbilityNames: ['Deep Wound']
  },
  {
    id: 'high-five',
    name: 'High five',
    type: 'mo',
    summary: 'Change the result of any die that you have rolled for your hero to a .',
    rulesText:
      'Change the result of any die that you have rolled for your hero to a . This ability can only be used once per combat.',
    usageLimit: 'This ability can only be used once per combat.'
  },
  {
    id: 'holy-protector',
    name: 'Holy protector',
    type: 'pa',
    summary:
      'Each undead opponent takes 1 point of damage at the end of every combat round, ignoring armour.',
    rulesText:
      'Each undead opponent takes 1 point of damage at the end of every combat round, ignoring armour.'
  },
  {
    id: 'hooked',
    name: 'Hooked',
    type: 'mo',
    summary:
      'Use this ability to save one die result from your attack speed roll to use in the next combat round.',
    rulesText:
      'Use this ability to save one die result from your attack speed roll to use in the next combat round. You cannot change or re-roll the saved die. Hooked can only be used once per combat.',
    usageLimit: 'Hooked can only be used once per combat.'
  },
  {
    id: 'hypnotise',
    name: 'Hypnotise',
    type: 'mo',
    summary: 'All of your opponent’s results for their damage score can be rerolled.',
    rulesText:
      'All of your opponent’s results for their damage score can be rerolled. You must accept the result of the rerolled dice.'
  },
  {
    id: 'immobilise',
    name: 'Immobilise',
    type: 'sp',
    summary: '(see Webbed).',
    rulesText: '(see Webbed). You can only use immobilise once per combat.',
    usageLimit: 'You can only use immobilise once per combat.',
    linkedAbilityNames: ['Webbed']
  },
  {
    id: 'impale',
    name: 'Impale',
    type: 'co',
    summary: 'A penetrating blow that increases your damage score by 3.',
    rulesText:
      'A penetrating blow that increases your damage score by 3. In the next combat round, your opponent’s speed is lowered by 1. You can only use impale once per combat.',
    usageLimit: 'You can only use impale once per combat.'
  },
  {
    id: 'indomitable',
    name: 'Indomitable',
    type: 'pa',
    summary: 'You are immune to any effects or abilities that would lower your brawn in combat.',
    rulesText: 'You are immune to any effects or abilities that would lower your brawn in combat.'
  },
  {
    id: 'insight',
    name: 'Insight',
    type: 'mo',
    summary: 'Cast any time in combat to lower your opponent’s armour by 2 for two combat rounds.',
    rulesText:
      'Cast any time in combat to lower your opponent’s armour by 2 for two combat rounds. You can only use insight once per combat.',
    usageLimit: 'You can only use insight once per combat.'
  },
  {
    id: 'insulated',
    name: 'Insulated',
    type: 'pa',
    summary: 'This ability will protect you from some opponents’ lightning attacks.',
    rulesText:
      'This ability will protect you from some opponents’ lightning attacks. See combat descriptions for when you can use this ability.'
  },
  {
    id: 'iron-will',
    name: 'Iron will',
    type: 'mo',
    summary: '(see Might of stone).',
    rulesText: '(see Might of stone). You can only use iron will once per combat.',
    usageLimit: 'You can only use iron will once per combat.',
    linkedAbilityNames: ['Might Of Stone']
  },
  {
    id: 'knockdown',
    name: 'Knockdown',
    type: 'sp',
    summary: '(see Webbed).',
    rulesText: '(see Webbed). You can only use knockdown once per combat.',
    usageLimit: 'You can only use knockdown once per combat.',
    linkedAbilityNames: ['Webbed']
  },
  {
    id: 'last-defence',
    name: 'Last defence',
    type: 'mo',
    summary: 'If your health is 10 or less, you may raise your brawn by 2.',
    rulesText: 'If your health is 10 or less, you may raise your brawn by 2.'
  },
  {
    id: 'last-rites',
    name: 'Last rites',
    type: 'pa',
    summary:
      'Once an opponent has 15 or less health, you can instantly cast this spell to lower your opponent’s speed and armour by 1 for the remainder of the combat.',
    rulesText:
      'Once an opponent has 15 or less health, you can instantly cast this spell to lower your opponent’s speed and armour by 1 for the remainder of the combat. Last rites can only be used once per combat.',
    usageLimit: 'Last rites can only be used once per combat.'
  },
  {
    id: 'leech',
    name: 'Leech',
    type: 'pa',
    summary:
      'Every time your damage score/damage dice causes health damage to your opponent, you may restore 2 health.',
    rulesText:
      'Every time your damage score/damage dice causes health damage to your opponent, you may restore 2 health. This cannot take you above your maximum health.'
  },
  {
    id: 'ley-line-infusion',
    name: 'Ley line infusion',
    type: 'co',
    summary: 'Call on the fickle powers of nature to aid you.',
    rulesText:
      'Call on the fickle powers of nature to aid you. Instead of rolling for a damage score, roll 1 die. If the result is: Both you and your opponent take 1 die of damage, ignoring armour. Roll separately for each. or You are healed for 5 health and your opponent takes 1 die of damage, ignoring armour. or You are healed for 8 health and your opponent takes 1 die of damage, ignoring armour. You and an ally are both healed for 8 health and your opponent takes 1 die of damage, ignoring armour.'
  },
  {
    id: 'lightning',
    name: 'Lightning',
    type: 'pa',
    summary:
      'Every time you take health damage as a result of an opponent’s damage score/damage dice, you automatically inflict 2 points of damage to them in return.',
    rulesText:
      'Every time you take health damage as a result of an opponent’s damage score/damage dice, you automatically inflict 2 points of damage to them in return. This ability ignores armour. (Note: If you have multiple items with lightning, you still only inflict 2 damage.)'
  },
  {
    id: 'magic-tap',
    name: 'Magic tap',
    type: 'mo',
    summary:
      'Cast this spell any time in combat to raise your magic score by 2 for one combat round.',
    rulesText:
      'Cast this spell any time in combat to raise your magic score by 2 for one combat round. If you roll a double (for attack speed or damage), then this spell is restored and can be used again.'
  },
  {
    id: 'mangle',
    name: 'Mangle',
    type: 'mo',
    summary: 'For each you roll for your damage score, you can add 2 to the result.',
    rulesText: 'For each you roll for your damage score, you can add 2 to the result.'
  },
  {
    id: 'many-scales',
    name: 'Many scales',
    type: 'mo',
    summary: '(see Might of stone).',
    rulesText: '(see Might of stone). You can only use this ability once per combat.',
    usageLimit: 'You can only use this ability once per combat.',
    linkedAbilityNames: ['Might Of Stone']
  },
  {
    id: 'meditation',
    name: 'Meditation',
    type: 'co',
    summary: 'Instead of rolling for a damage score, you can cast meditation.',
    rulesText:
      'Instead of rolling for a damage score, you can cast meditation. This automatically heals 1 health at the end of every combat round for the duration of the combat.'
  },
  {
    id: 'melt',
    name: 'Melt',
    type: 'co',
    summary: '(see Corrode).',
    rulesText: '(see Corrode). You can only use melt once per combat.',
    usageLimit: 'You can only use melt once per combat.',
    linkedAbilityNames: ['Corrode']
  },
  {
    id: 'might-of-stone',
    name: 'Might of stone',
    type: 'mo',
    summary:
      'You may instantly increase your own or an ally’s armour score by 3 for one combat round.',
    rulesText:
      'You may instantly increase your own or an ally’s armour score by 3 for one combat round. You can only use this ability once per combat.',
    usageLimit: 'You can only use this ability once per combat.'
  },
  {
    id: 'miracle',
    name: 'Miracle',
    type: 'pa',
    summary:
      'Your bless ability now increases one attribute (magic or brawn) by 2 for the remainder of the combat.',
    rulesText:
      'Your bless ability now increases one attribute (magic or brawn) by 2 for the remainder of the combat.'
  },
  {
    id: 'missionarys-calling-set',
    name: 'Missionary’s calling set',
    type: 'set',
    summary:
      'If your hero is equipped with both items from the missionary’s calling set (head and chest) then you may use the penance ability (see Penance).',
    rulesText:
      'If your hero is equipped with both items from the missionary’s calling set (head and chest) then you may use the penance ability (see Penance).',
    linkedAbilityNames: ['Penance']
  },
  {
    id: 'monkey-mob',
    name: 'Monkey mob',
    type: 'co',
    summary:
      'Instead of rolling for a damage score, you can summon a monkey mob to pelt a single opponent with stones.',
    rulesText:
      'Instead of rolling for a damage score, you can summon a monkey mob to pelt a single opponent with stones. The mob cause 2 damage at the end of each combat round, ignoring armour, for the duration of the combat. This ability can only be used once per combat.',
    usageLimit: 'This ability can only be used once per combat.'
  },
  {
    id: 'near-death',
    name: 'Near death',
    type: 'mo',
    summary: 'If your health is 10 or less, you may raise your magic by 2.',
    rulesText: 'If your health is 10 or less, you may raise your magic by 2.'
  },
  {
    id: 'overload',
    name: 'Overload',
    type: 'co',
    summary:
      'You can use the overload ability to roll an extra dice when determining your damage score.',
    rulesText:
      'You can use the overload ability to roll an extra dice when determining your damage score. You can only use this ability once per combat.',
    usageLimit: 'You can only use this ability once per combat.'
  },
  {
    id: 'overpower',
    name: 'Overpower',
    type: 'co',
    summary:
      'This ability stops your opponent from rolling for damage after they have won a round, and automatically inflicts 2 damage dice, ignoring armour, to your opponent.',
    rulesText:
      'This ability stops your opponent from rolling for damage after they have won a round, and automatically inflicts 2 damage dice, ignoring armour, to your opponent. You can only use overpower once per combat.',
    usageLimit: 'You can only use overpower once per combat.'
  },
  {
    id: 'packmaster',
    name: 'Packmaster',
    type: 'co',
    summary:
      'Instead of rolling for a damage score, you can summon a molten hound to attack a single opponent.',
    rulesText:
      'Instead of rolling for a damage score, you can summon a molten hound to attack a single opponent. The hound causes 2 damage at the end of each combat round, ignoring armour. As soon as you roll a double (for speed or damage), the hound leaves the combat. You can only use this ability once per combat.',
    usageLimit: 'You can only use this ability once per combat.'
  },
  {
    id: 'pagans-spirit-set',
    name: 'Pagan’s spirit set',
    type: 'set',
    summary:
      'If your hero is equipped with both items from the pagan’s spirit set (dagger and boots) then you may use the vindicator ability (see Vindicator).',
    rulesText:
      'If your hero is equipped with both items from the pagan’s spirit set (dagger and boots) then you may use the vindicator ability (see Vindicator).',
    linkedAbilityNames: ['Vindicator']
  },
  {
    id: 'parasite',
    name: 'Parasite',
    type: 'mo',
    summary: '(see Steal).',
    rulesText: '(see Steal). You can only use parasite once per combat.',
    usageLimit: 'You can only use parasite once per combat.',
    linkedAbilityNames: ['Steal']
  },
  {
    id: 'parry',
    name: 'Parry',
    type: 'co',
    summary:
      'Use this ability to stop your opponent rolling for damage after they have won a round.',
    rulesText:
      'Use this ability to stop your opponent rolling for damage after they have won a round. This ability can only be used once per combat.',
    usageLimit: 'This ability can only be used once per combat.'
  },
  {
    id: 'penance',
    name: 'Penance',
    type: 'mo',
    summary: 'You may spend 4 health to add one extra die when rolling for your damage score.',
    rulesText:
      'You may spend 4 health to add one extra die when rolling for your damage score. You may choose to use this ability before or after rolling your dice. Penance can only be used once per combat.',
    usageLimit: 'Penance can only be used once per combat.'
  },
  {
    id: 'piercing',
    name: 'Piercing',
    type: 'co',
    summary:
      'Use piercing to ignore your opponent’s armour and apply your full damage score to their health.',
    rulesText:
      'Use piercing to ignore your opponent’s armour and apply your full damage score to their health. This ability can only be used once per combat.',
    usageLimit: 'This ability can only be used once per combat.'
  },
  {
    id: 'pillage',
    name: 'Pillage',
    type: 'pa',
    summary:
      'Each time you win a combat, roll two dice and automatically receive that amount of gold as a reward.',
    rulesText:
      'Each time you win a combat, roll two dice and automatically receive that amount of gold as a reward. This is in addition to any other gold or treasure you might receive.'
  },
  {
    id: 'pound',
    name: 'Pound',
    type: 'co',
    summary: 'A mighty blow that increases your damage score by 3.',
    rulesText:
      'A mighty blow that increases your damage score by 3. However, in the next combat round you must lower your speed by 1. This ability can only be used once per combat.',
    usageLimit: 'This ability can only be used once per combat.'
  },
  {
    id: 'primal',
    name: 'Primal',
    type: 'co',
    summary: 'Instead of rolling for a damage score, you can cast this enchantment.',
    rulesText:
      'Instead of rolling for a damage score, you can cast this enchantment. It will automatically raise your own or an ally’s brawn and magic score by 2 for the remainder of the battle. Primal can only be used once per combat.',
    usageLimit: 'Primal can only be used once per combat.'
  },
  {
    id: 'prophecy',
    name: 'Prophecy',
    type: 'co',
    summary:
      'Use this ability when you have lost a combat round, to avoid taking damage from your opponent.',
    rulesText:
      'Use this ability when you have lost a combat round, to avoid taking damage from your opponent. You can only use this ability once per combat.',
    usageLimit: 'You can only use this ability once per combat.'
  },
  {
    id: 'prowler-set',
    name: 'Prowler set',
    type: 'pa',
    summary:
      'If your hero is wearing all three items from the prowler set (head, gloves and chest) then you may use the prowler ability.',
    rulesText:
      'If your hero is wearing all three items from the prowler set (head, gloves and chest) then you may use the prowler ability. This allows you to use evade, blind strike, backstab, sidestep and vanish (if available) without counting them towards your quota of hexed abilities.'
  },
  {
    id: 'purge',
    name: 'Purge',
    type: 'mo',
    summary:
      'You may cast this spell on yourself or an ally to automatically remove all disease and venom ePects.',
    rulesText:
      'You may cast this spell on yourself or an ally to automatically remove all disease and venom ePects. This ability can only be used once per combat.',
    usageLimit: 'This ability can only be used once per combat.'
  },
  {
    id: 'quicksilver',
    name: 'Quicksilver',
    type: 'sp',
    summary: 'Increase your speed by 2 for one combat round.',
    rulesText:
      'Increase your speed by 2 for one combat round. You can only use quicksilver once per combat.',
    usageLimit: 'You can only use quicksilver once per combat.'
  },
  {
    id: 'radiance',
    name: 'Radiance',
    type: 'sp',
    summary: 'Dazzle your foes, temporarily blinding them.',
    rulesText:
      'Dazzle your foes, temporarily blinding them. This lowers your opponent’s speed by 2 for one combat round. Radiance can only be used once per combat.',
    usageLimit: 'Radiance can only be used once per combat.'
  },
  {
    id: 'rake',
    name: 'Rake',
    type: 'co',
    summary: 'Instead of rolling for a damage score, you can rake an opponent.',
    rulesText:
      'Instead of rolling for a damage score, you can rake an opponent. This inflicts 3 damage dice, ignoring armour. (Note: You cannot use modifiers with this ability.) You can only use rake once per combat.',
    usageLimit: 'You can only use rake once per combat.'
  },
  {
    id: 'reaper',
    name: 'Reaper',
    type: 'mo',
    summary:
      'For each 5 health damage that your damage score inflicts on an opponent, you can heal 1 health (rounding down).',
    rulesText:
      'For each 5 health damage that your damage score inflicts on an opponent, you can heal 1 health (rounding down). For example, if you inflicted 19 damage to an opponent, you could heal 3 health. You can only use reaper once per combat.',
    usageLimit: 'You can only use reaper once per combat.'
  },
  {
    id: 'reckless',
    name: 'Reckless',
    type: 'sp',
    summary: 'Use this ability to roll an extra die for your attack speed.',
    rulesText:
      'Use this ability to roll an extra die for your attack speed. However, if you lose the combat round, your opponent gets an extra damage die.'
  },
  {
    id: 'redemption',
    name: 'Redemption',
    type: 'mo',
    summary: 'Use this ability to raise your brawn by 2 for one combat round and heal 4 health.',
    rulesText:
      'Use this ability to raise your brawn by 2 for one combat round and heal 4 health. This ability can only be used once per combat.',
    usageLimit: 'This ability can only be used once per combat.'
  },
  {
    id: 'refresh',
    name: 'Refresh',
    type: 'mo',
    summary:
      'Cast this spell any time in combat to restore an ability that you or an ally has already used – allowing you to use it again.',
    rulesText:
      'Cast this spell any time in combat to restore an ability that you or an ally has already used – allowing you to use it again. You can only cast refresh once per combat.',
    usageLimit: 'You can only cast refresh once per combat.'
  },
  {
    id: 'regrowth',
    name: 'Regrowth',
    type: 'mo',
    summary:
      'You can cast this spell any time in combat to automatically heal yourself or an ally for 6 health.',
    rulesText:
      'You can cast this spell any time in combat to automatically heal yourself or an ally for 6 health. This ability can only be used once per combat. If you have multiple items with the regrowth ability, each one can be used once to restore 6 health.',
    usageLimit: 'This ability can only be used once per combat.'
  },
  {
    id: 'resolve',
    name: 'Resolve',
    type: 'mo',
    summary:
      'Cast this spell any time in combat to raise your own or an ally’s armour by 4 for one combat round.',
    rulesText:
      'Cast this spell any time in combat to raise your own or an ally’s armour by 4 for one combat round.'
  },
  {
    id: 'retaliation',
    name: 'Retaliation',
    type: 'co',
    summary:
      'When your opponent’s damage score causes health damage, you can immediately retaliate by inflicting 1 damage dice back to them, ignoring armour.',
    rulesText:
      'When your opponent’s damage score causes health damage, you can immediately retaliate by inflicting 1 damage dice back to them, ignoring armour. You can only use retaliation once per combat.',
    usageLimit: 'You can only use retaliation once per combat.'
  },
  {
    id: 'roll-with-it',
    name: 'Roll with it',
    type: 'mo',
    summary:
      'If you win a round, you can use the result of one of your attack speed dice for your damage score (adding your brawn as normal).',
    rulesText:
      'If you win a round, you can use the result of one of your attack speed dice for your damage score (adding your brawn as normal). You can only use this ability once per combat.',
    usageLimit: 'You can only use this ability once per combat.'
  },
  {
    id: 'rust',
    name: 'Rust',
    type: 'co',
    summary:
      'If your damage score causes health damage to your opponent, you can also inflict rust.',
    rulesText:
      'If your damage score causes health damage to your opponent, you can also inflict rust. This lowers your opponent’s armour by 2 for the remainder of the combat.'
  },
  {
    id: 'safe-path',
    name: 'Safe path',
    type: 'sp',
    summary: '(see Fearless).',
    rulesText: '(see Fearless). You can only use safe path once per combat.',
    usageLimit: 'You can only use safe path once per combat.',
    linkedAbilityNames: ['Fearless']
  },
  {
    id: 'savage-arms-set',
    name: 'Savage arms set',
    type: 'set',
    summary:
      'If your hero is equipped with both items from the savage arms set (main hand and left hand axe) then you may use the mangle ability (see Mangle).',
    rulesText:
      'If your hero is equipped with both items from the savage arms set (main hand and left hand axe) then you may use the mangle ability (see Mangle).',
    linkedAbilityNames: ['Mangle']
  },
  {
    id: 'savage-call',
    name: 'Savage call',
    type: 'co',
    summary: 'Instead of rolling for a damage score, you can utter a savage call.',
    rulesText:
      'Instead of rolling for a damage score, you can utter a savage call. This will automatically raise your brawn score by 2 for the remainder of the battle.'
  },
  {
    id: 'savagery',
    name: 'Savagery',
    type: 'mo',
    summary: 'You may raise your brawn score by 2 for one combat round.',
    rulesText:
      'You may raise your brawn score by 2 for one combat round. You can only use savagery once per combat.',
    usageLimit: 'You can only use savagery once per combat.'
  },
  {
    id: 'sear',
    name: 'Sear',
    type: 'mo',
    summary:
      'Add 1 to the result of each die you roll for your damage score, for the duration of the combat.',
    rulesText:
      'Add 1 to the result of each die you roll for your damage score, for the duration of the combat. (Note: if you have multiple items with sear, you can still only add 1 to the result.)'
  },
  {
    id: 'searing-mantle',
    name: 'Searing mantle',
    type: 'pa',
    summary: 'Your armour is coated in fire.',
    rulesText:
      'Your armour is coated in fire. This causes 1 damage to all opponents at the end of every combat round for every 4 armour you are wearing.'
  },
  {
    id: 'second-skin',
    name: 'Second skin',
    type: 'pa',
    summary: 'You are immune to the piercing ability.',
    rulesText:
      'You are immune to the piercing ability. If an opponent uses piercing, you may use armour as normal to absorb the damage.'
  },
  {
    id: 'seraphims-symbols-set',
    name: 'Seraphim’s symbols set',
    type: 'set',
    summary:
      'If your hero is equipped with both items from the seraphim’s symbols set (necklace and ring) then you may use the tranquillity ability (see Tranquillity).',
    rulesText:
      'If your hero is equipped with both items from the seraphim’s symbols set (necklace and ring) then you may use the tranquillity ability (see Tranquillity).',
    linkedAbilityNames: ['Tranquillity']
  },
  {
    id: 'shadow-fury',
    name: 'Shadow fury',
    type: 'co',
    summary:
      'Use this ability to add the speed of both your weapons (main hand and left hand) to your damage score.',
    rulesText:
      'Use this ability to add the speed of both your weapons (main hand and left hand) to your damage score. This ability can only be used once per combat.',
    usageLimit: 'This ability can only be used once per combat.'
  },
  {
    id: 'shadow-speed',
    name: 'Shadow speed',
    type: 'mo',
    summary: 'When rolling for your attack speed, all results of can be changed to a .',
    rulesText: 'When rolling for your attack speed, all results of can be changed to a .'
  },
  {
    id: 'shatter',
    name: 'Shatter',
    type: 'co',
    summary:
      'If your damage score causes health damage to your opponent, you can also shatter them.',
    rulesText:
      'If your damage score causes health damage to your opponent, you can also shatter them. This reduces their armour by 2 for the remainder of the combat. You can only use shatter once per combat.',
    usageLimit: 'You can only use shatter once per combat.'
  },
  {
    id: 'shock-treatment',
    name: 'Shock treatment',
    type: 'mo',
    summary:
      'If an ally falls in battle, you can use shock treatment to restore them back to 10 health.',
    rulesText:
      'If an ally falls in battle, you can use shock treatment to restore them back to 10 health. This also removes all passive effects on that hero. This ability can only be used once per combat.',
    usageLimit: 'This ability can only be used once per combat.'
  },
  {
    id: 'shock',
    name: 'Shock!',
    type: 'co',
    summary:
      'If your damage score causes health damage to your opponent, you can also electrocute them with the shock!',
    rulesText:
      'If your damage score causes health damage to your opponent, you can also electrocute them with the shock! ability. This inflicts 1 extra damage for every 2 points of armour your opponent is wearing, rounding up. You can only use shock! once per combat.',
    usageLimit: 'You can only use shock! once per combat.'
  },
  {
    id: 'shunt',
    name: 'Shunt',
    type: 'co',
    summary: 'If your damage score causes health damage to your opponent, you can also shunt them.',
    rulesText:
      'If your damage score causes health damage to your opponent, you can also shunt them. This reduces their speed by 2 for the next combat round. You can only use shunt once per combat.',
    usageLimit: 'You can only use shunt once per combat.'
  },
  {
    id: 'sidestep',
    name: 'Sidestep',
    type: 'co',
    summary: '(see Dodge).',
    rulesText: '(see Dodge). You can only use sidestep once per combat.',
    usageLimit: 'You can only use sidestep once per combat.',
    linkedAbilityNames: ['Dodge']
  },
  {
    id: 'sideswipe',
    name: 'Sideswipe',
    type: 'co',
    summary: '(see Retaliation).',
    rulesText: '(see Retaliation). You can only use sideswipe once per combat.',
    usageLimit: 'You can only use sideswipe once per combat.',
    linkedAbilityNames: ['Retaliation']
  },
  {
    id: 'silver-frost',
    name: 'Silver frost',
    type: 'mo',
    summary:
      'Use silver frost to ‘freeze’ your opponent’s attack speed dice, forcing them to use the same dice result in the next combat round.',
    rulesText:
      'Use silver frost to ‘freeze’ your opponent’s attack speed dice, forcing them to use the same dice result in the next combat round. You can only use silver frost once per combat.',
    usageLimit: 'You can only use silver frost once per combat.'
  },
  {
    id: 'siphon',
    name: 'Siphon',
    type: 'mo',
    summary: 'All of your opponent’s results become a when rolling for their damage score.',
    rulesText: 'All of your opponent’s results become a when rolling for their damage score.'
  },
  {
    id: 'skewer',
    name: 'Skewer',
    type: 'co',
    summary: 'Instead of rolling for a damage score, you can skewer your opponents.',
    rulesText:
      'Instead of rolling for a damage score, you can skewer your opponents. Roll 1 damage die and apply the result to each of your opponents, ignoring their armour. This also lowers their speed by 1 for the next combat round. You can only use skewer once per combat.',
    usageLimit: 'You can only use skewer once per combat.'
  },
  {
    id: 'slam',
    name: 'Slam',
    type: 'co',
    summary:
      'Use this ability to stop your opponent rolling for damage when they have won a round.',
    rulesText:
      'Use this ability to stop your opponent rolling for damage when they have won a round. In the next combat round only, your opponent’s speed is reduced by 1. You can only use this ability once per combat.',
    usageLimit: 'You can only use this ability once per combat.'
  },
  {
    id: 'slick',
    name: 'Slick',
    type: 'co',
    summary:
      'If you win a round, you can use the total of your attack speed dice for your damage score (adding your brawn as normal).',
    rulesText:
      'If you win a round, you can use the total of your attack speed dice for your damage score (adding your brawn as normal). You can only use this ability once per combat. (Note: you cannot use modifier abilities to alter these dice results once they are used for your damage score.)',
    usageLimit: 'You can only use this ability once per combat.'
  },
  {
    id: 'snake-strike',
    name: 'Snake strike',
    type: 'pa',
    summary:
      'Before the first combat round begins you may automatically inflict 2 damage dice to a single opponent, ignoring armour.',
    rulesText:
      '(requires a snake in the left hand.) Before the first combat round begins you may automatically inflict 2 damage dice to a single opponent, ignoring armour. This will also inflict any harmful passive abilities you have, such as bleed and venom.',
    requirements: ['A snake in the left hand.']
  },
  {
    id: 'sneak',
    name: 'Sneak',
    type: 'mo',
    summary: 'You may change the result of one of your opponent’s speed dice to a .',
    rulesText:
      'You may change the result of one of your opponent’s speed dice to a . This ability can only be used once per combat.',
    usageLimit: 'This ability can only be used once per combat.'
  },
  {
    id: 'spirit-mark',
    name: 'Spirit mark',
    type: 'co',
    summary:
      'When your damage score causes health damage to an opponent, you can also mark them with an ancestral rune.',
    rulesText:
      'When your damage score causes health damage to an opponent, you can also mark them with an ancestral rune. In subsequent combat rounds, the mark allows you to increase your damage score by 2 against this same opponent for the remainder of the battle. Allies also benefit from this modifier. Spirit mark can only be used once per combat.',
    usageLimit: 'Spirit mark can only be used once per combat.'
  },
  {
    id: 'spirit-ward',
    name: 'Spirit ward',
    type: 'mo',
    summary:
      'Cast this spell any time in combat, on yourself or an ally, to raise armour by 6 for one combat round.',
    rulesText:
      'Cast this spell any time in combat, on yourself or an ally, to raise armour by 6 for one combat round. Spirit ward can only be used once per combat.',
    usageLimit: 'Spirit ward can only be used once per combat.'
  },
  {
    id: 'stagger',
    name: 'Stagger',
    type: 'co',
    summary: 'If your damage score causes health damage to your opponent, you can stagger them.',
    rulesText:
      'If your damage score causes health damage to your opponent, you can stagger them. This lowers their armour to zero for the next combat round only. You can only use stagger once per combat.',
    usageLimit: 'You can only use stagger once per combat.'
  },
  {
    id: 'steadfast',
    name: 'Steadfast',
    type: 'pa',
    summary: 'You are immune to knockdown.',
    rulesText: 'You are immune to knockdown. If an opponent has this ability, you can ignore it.'
  },
  {
    id: 'steal',
    name: 'Steal',
    type: 'mo',
    summary:
      'Use this ability any time in combat to automatically raise one of your attributes (speed, brawn, magic or armour) to match your opponent’s.',
    rulesText:
      'Use this ability any time in combat to automatically raise one of your attributes (speed, brawn, magic or armour) to match your opponent’s. The effect wears off at the end of the combat round. You can only use steal once per combat.',
    usageLimit: 'You can only use steal once per combat.'
  },
  {
    id: 'stone-rain',
    name: 'Stone rain',
    type: 'co',
    summary: 'Instead of rolling for damage after winning a round, you can cast stone rain.',
    rulesText:
      'Instead of rolling for damage after winning a round, you can cast stone rain. This will automatically inflict 1 damage die to a single opponent, ignoring armour. In each consecutive round, stone rain will double its damage on the same opponent. (In the second round, you would roll 2 damage dice, the third round 4 damage dice.) If you use another ability (of any type) or lose a round, stone rain ends. This ability will last up to three rounds (4 damage dice). It can only be cast once per combat.',
    usageLimit: 'It can only be cast once per combat.'
  },
  {
    id: 'stone-skin',
    name: 'Stone skin',
    type: 'co',
    summary: 'Instead of rolling for a damage score, you can activate stone skin.',
    rulesText:
      'Instead of rolling for a damage score, you can activate stone skin. This lowers your speed by 2. Stone skin can be removed at any time by winning a combat round and choosing not to roll for damage. While in stone skin: If an opponent wins a combat round, roll a die. On a or result, their blow glances off your stone skin and they do not roll for damage. You cannot use any abilities other than trample. Passive abilities that have already been applied (such as bleed) will continue to damage opponents.'
  },
  {
    id: 'stun',
    name: 'Stun',
    type: 'sp',
    summary: '(see Webbed).',
    rulesText: '(see Webbed). You can only use stun once per combat.',
    usageLimit: 'You can only use stun once per combat.',
    linkedAbilityNames: ['Webbed']
  },
  {
    id: 'suppress',
    name: 'Suppress',
    type: 'mo',
    summary: 'Reduce the result of your opponent’s attack speed by 2 for one combat round.',
    rulesText:
      'Reduce the result of your opponent’s attack speed by 2 for one combat round. Suppress can only be used once per combat.',
    usageLimit: 'Suppress can only be used once per combat.'
  },
  {
    id: 'sure-edge',
    name: 'Sure edge',
    type: 'mo',
    summary: 'If your hero is equipped with an axe, sword, dagger or spear, you can use sure edge.',
    rulesText:
      'If your hero is equipped with an axe, sword, dagger or spear, you can use sure edge. This adds 1 to each die you roll for your damage score for the duration of the combat.'
  },
  {
    id: 'sure-grip',
    name: 'Sure grip',
    type: 'mo',
    summary: 'All results can be changed to a result when rolling for your attack speed.',
    rulesText: 'All results can be changed to a result when rolling for your attack speed.'
  },
  {
    id: 'surefooted',
    name: 'Surefooted',
    type: 'mo',
    summary: 'You may re-roll all of your hero’s speed dice.',
    rulesText:
      'You may re-roll all of your hero’s speed dice. You must accept the result of the second roll. Surefooted can only be used once per combat.',
    usageLimit: 'Surefooted can only be used once per combat.'
  },
  {
    id: 'surge',
    name: 'Surge',
    type: 'co',
    summary: 'A powerful attack that increases your magic score by 3.',
    rulesText:
      'A powerful attack that increases your magic score by 3. However, in the next combat round you must lower your speed by 1. This ability can only be used once per combat.',
    usageLimit: 'This ability can only be used once per combat.'
  },
  {
    id: 'swarm',
    name: 'Swarm',
    type: 'co',
    summary: 'Instead of rolling for a damage score, you can unleash a swarm of bugs.',
    rulesText:
      'Instead of rolling for a damage score, you can unleash a swarm of bugs. Roll 1 damage die and apply this to a single opponent, ignoring armour. In the next combat round only, their speed is lowered by 1. This ability can only be used once per combat.',
    usageLimit: 'This ability can only be used once per combat.'
  },
  {
    id: 'sweet-spot',
    name: 'Sweet spot',
    type: 'pa',
    summary: 'Before a combat begins, choose a number 1–6.',
    rulesText:
      'Before a combat begins, choose a number 1–6. Each time your opponent rolls a die with this result when rolling for attack speed, they automatically take 2 damage.'
  },
  {
    id: 'thorn-armour',
    name: 'Thorn armour',
    type: 'co',
    summary: 'Use this ability to raise your armour by 3 for one combat round.',
    rulesText:
      'Use this ability to raise your armour by 3 for one combat round. It also inflicts 1 damage die, ignoring armour, to all your opponents (roll once and apply the same damage to each opponent). This ability can only be used once per combat.',
    usageLimit: 'This ability can only be used once per combat.'
  },
  {
    id: 'thorn-cage',
    name: 'Thorn cage',
    type: 'co',
    summary: 'Instead of rolling for a damage score, you can cast thorn cage.',
    rulesText:
      'Instead of rolling for a damage score, you can cast thorn cage. It automatically encases one opponent in a cage of thorns, inflicting 1 damage die (ignoring armour). It also inflicts 1 point of damage to the same opponent at the end of each combat round for the duration of the combat. Thorn cage can only be used once per combat.',
    usageLimit: 'Thorn cage can only be used once per combat.'
  },
  {
    id: 'thorns',
    name: 'Thorns',
    type: 'pa',
    summary:
      'You automatically inflict 1 damage to all of your opponents, at the end of every combat round.',
    rulesText:
      'You automatically inflict 1 damage to all of your opponents, at the end of every combat round. This ability ignores armour.'
  },
  {
    id: 'time-shift',
    name: 'Time shift',
    type: 'sp',
    summary: 'You may raise your speed to match your opponent’s for three combat rounds.',
    rulesText:
      'You may raise your speed to match your opponent’s for three combat rounds. You cannot play another speed ability until time shift has faded. This ability can only be used once per combat.',
    usageLimit: 'This ability can only be used once per combat.'
  },
  {
    id: 'tome-raider',
    name: 'Tome raider',
    type: 'pa',
    summary: 'Using the monocle you are able to unlock the hidden secrets of the arcane.',
    rulesText:
      'Using the monocle you are able to unlock the hidden secrets of the arcane. You may automatically add 2 magic to each spell book in your possession.'
  },
  {
    id: 'toxicology',
    name: 'Toxicology',
    type: 'pa',
    summary: 'You are immune to all delirium, disease and venom effects.',
    rulesText: 'You are immune to all delirium, disease and venom effects.'
  },
  {
    id: 'trample',
    name: 'Trample',
    type: 'co',
    summary: 'Instead of rolling for a damage score, you can trample.',
    rulesText:
      'Instead of rolling for a damage score, you can trample. Roll 3 damage dice and apply the result to each of your opponents, ignoring armour. You can only use trample once per combat.',
    usageLimit: 'You can only use trample once per combat.'
  },
  {
    id: 'tranquillity',
    name: 'Tranquillity',
    type: 'pa',
    summary:
      'You may heal 2 health a round when you use the meditation ability, instead of only 1.',
    rulesText:
      'You may heal 2 health a round when you use the meditation ability, instead of only 1.'
  },
  {
    id: 'tremor-strike',
    name: 'Tremor strike',
    type: 'sp',
    summary: 'Make the ground beneath your enemies’ feet tremble.',
    rulesText:
      'Make the ground beneath your enemies’ feet tremble. This lowers opponents’ speed by 2 for two combat rounds.'
  },
  {
    id: 'trickster',
    name: 'Trickster',
    type: 'mo',
    summary: 'You may swap one of your opponent’s speed die for your own.',
    rulesText:
      'You may swap one of your opponent’s speed die for your own. You can only use trickster once per combat.',
    usageLimit: 'You can only use trickster once per combat.'
  },
  {
    id: 'turn-up-the-heat',
    name: 'Turn up the heat',
    type: 'pa',
    summary: 'Increase the damage caused by fire aura by 1.',
    rulesText:
      'Increase the damage caused by fire aura by 1. Allies in team battles also benefit from this increase.'
  },
  {
    id: 'underhand',
    name: 'Underhand',
    type: 'mo',
    summary:
      'If you get a double when rolling for attack speed but your result is lower than your opponent’s, you can use underhand to automatically win the round.',
    rulesText:
      'If you get a double when rolling for attack speed but your result is lower than your opponent’s, you can use underhand to automatically win the round. Underhand can only be used once per combat.',
    usageLimit: 'Underhand can only be used once per combat.'
  },
  {
    id: 'unstoppable',
    name: 'Unstoppable',
    type: 'mo',
    summary:
      'When an opponent wins a combat round, you may spend 5 health to automatically win it back and roll for damage.',
    rulesText:
      'When an opponent wins a combat round, you may spend 5 health to automatically win it back and roll for damage. You can only use unstoppable once per combat.',
    usageLimit: 'You can only use unstoppable once per combat.'
  },
  {
    id: 'vampirism',
    name: 'Vampirism',
    type: 'mo',
    summary:
      'When you inflict damage to your opponent you can heal yourself for half the amount of health your opponent has lost, rounding up.',
    rulesText:
      'When you inflict damage to your opponent you can heal yourself for half the amount of health your opponent has lost, rounding up. You can only use vampirism once per combat.',
    usageLimit: 'You can only use vampirism once per combat.'
  },
  {
    id: 'vanish',
    name: 'Vanish',
    type: 'co',
    summary: '(see Dodge).',
    rulesText:
      '(see Dodge). Use vanish to turn invisible for several seconds, avoiding your opponent’s damage for one round. You can only use vanish once per combat.',
    usageLimit: 'You can only use vanish once per combat.',
    linkedAbilityNames: ['Dodge']
  },
  {
    id: 'veil',
    name: 'Veil',
    type: 'co',
    summary:
      'Use this ability when you have lost a combat round to avoid taking damage from your opponent’s damage score.',
    rulesText:
      'Use this ability when you have lost a combat round to avoid taking damage from your opponent’s damage score. You may also increase your speed by 1 for the duration of the next combat round. You can only use veil once per combat.',
    usageLimit: 'You can only use veil once per combat.'
  },
  {
    id: 'venom',
    name: 'Venom',
    type: 'pa',
    summary:
      'If your damage dice/damage score causes health damage to your opponent, they lose a further 2 health at the end of every combat round for the remainder of the combat.',
    rulesText:
      'If your damage dice/damage score causes health damage to your opponent, they lose a further 2 health at the end of every combat round for the remainder of the combat. This ability ignores armour.'
  },
  {
    id: 'vindicator',
    name: 'Vindicator',
    type: 'pa',
    summary:
      'You may use your double-punch ability twice in the same combat and add 2 to the result each time.',
    rulesText:
      'You may use your double-punch ability twice in the same combat and add 2 to the result each time.'
  },
  {
    id: 'volcanism-set',
    name: 'Volcanism set',
    type: 'pa',
    summary:
      'If your hero is wearing all three items from the volcanism set (head, gloves and chest) then you may use the volcanism ability.',
    rulesText:
      'If your hero is wearing all three items from the volcanism set (head, gloves and chest) then you may use the volcanism ability. This allows you to use back draft, fire aura, sear and fire shield (if available) without counting them towards your quota of hexed abilities.'
  },
  {
    id: 'volley',
    name: 'Volley',
    type: 'co',
    summary:
      'Instead of rolling for a damage score, you can use volley to shower your enemies with arrows.',
    rulesText:
      'Instead of rolling for a damage score, you can use volley to shower your enemies with arrows. Roll 1 damage die and apply the result to each of your opponents, ignoring their armour. You can only use volley once per combat.',
    usageLimit: 'You can only use volley once per combat.'
  },
  {
    id: 'vortex',
    name: 'Vortex',
    type: 'co',
    summary:
      'Instead of rolling for a damage score, you can cast vortex – a spinning whirlwind of dark energy.',
    rulesText:
      'Instead of rolling for a damage score, you can cast vortex – a spinning whirlwind of dark energy. At the start of each subsequent combat round, roll a die. On a or result, you have been hit by the vortex and must lose 2 health. A result of or higher, each opponent is hit instead and must lose 2 health. Once cast, the vortex stays in play for the rest of the combat. The die result cannot be modified.'
  },
  {
    id: 'war-paint',
    name: 'War paint',
    type: 'mo',
    summary: 'The runes on your body give you greater protection and strength.',
    rulesText:
      'The runes on your body give you greater protection and strength. You may raise your brawn or armour score by 3 for one combat round. You can only use war paint once per combat.',
    usageLimit: 'You can only use war paint once per combat.'
  },
  {
    id: 'wave',
    name: 'Wave',
    type: 'co',
    summary: 'Assault your enemies with a wave of mental energy.',
    rulesText:
      'Assault your enemies with a wave of mental energy. This does damage equal to your current magic score, ignoring armour. You can proportion this damage amongst any/all of your opponents, but no single opponent can take more than half of your magic score, rounding up. You can only use wave once per combat',
    usageLimit: 'You can only use wave once per combat'
  },
  {
    id: 'weaver',
    name: 'Weaver',
    type: 'pa',
    summary: 'Each time you play a combat ability, you may heal 2 health.',
    rulesText: 'Each time you play a combat ability, you may heal 2 health.'
  },
  {
    id: 'webbed',
    name: 'Webbed',
    type: 'sp',
    summary:
      'This ability reduces the number of dice your opponent can roll for attack speed by 1, for one combat round only.',
    rulesText:
      'This ability reduces the number of dice your opponent can roll for attack speed by 1, for one combat round only. You can only use this ability once per combat.',
    usageLimit: 'You can only use this ability once per combat.'
  },
  {
    id: 'wild-child',
    name: 'Wild child',
    type: 'mo',
    summary: 'You may add 1 to your die result, when using the ley line infusion ability.',
    rulesText: 'You may add 1 to your die result, when using the ley line infusion ability.'
  },
  {
    id: 'windblast',
    name: 'Windblast',
    type: 'sp',
    summary: '(see Webbed.) You can only use windblast once per combat.',
    rulesText: '(see Webbed.) You can only use windblast once per combat.',
    usageLimit: 'You can only use windblast once per combat.',
    linkedAbilityNames: ['Webbed']
  },
  {
    id: 'wisdom',
    name: 'Wisdom',
    type: 'mo',
    summary: 'Use any time in combat to raise your magic score by 2 for one combat round.',
    rulesText:
      'Use any time in combat to raise your magic score by 2 for one combat round. You can only use this ability once per combat.',
    usageLimit: 'You can only use this ability once per combat.'
  },
  {
    id: 'wish-master',
    name: 'Wish master',
    type: 'sp',
    summary: 'You can cast this spell at the start of a combat round to grow into a giant.',
    rulesText:
      'You can cast this spell at the start of a combat round to grow into a giant. Your speed is lowered by 1 but your magic and armour are increased by 2 for the remainder of the combat. Wish master can only be used once per combat.',
    usageLimit: 'Wish master can only be used once per combat.'
  },
  {
    id: 'wither',
    name: 'Wither',
    type: 'co',
    summary: 'Instead of rolling for a damage score, you can cast wither.',
    rulesText:
      'Instead of rolling for a damage score, you can cast wither. This inflicts 2 damage dice to a single opponent, ignoring armour. It also reduces their brawn or magic score by 1 for the remainder of the combat. You can only use wither once per combat.',
    usageLimit: 'You can only use wither once per combat.'
  }
];
