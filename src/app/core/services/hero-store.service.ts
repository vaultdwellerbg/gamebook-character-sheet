import { computed, effect, Injectable, signal } from '@angular/core';
import { GENERATED_ABILITIES } from '../data/generated/abilities.generated';
import { createDefaultHero } from '../data/hero-defaults';
import {
  EQUIPMENT_SLOT_DEFINITIONS,
  getEquipmentSlotLabel,
  isEquipmentSlotKey
} from '../models/equipment-slots';
import {
  ActiveAbilityEntry,
  ActiveAbilityOrigin,
  AbilityDefinition,
  BackpackItem,
  BackpackItemInput,
  CoreAttributeKey,
  EquipmentItemInput,
  EquippedItem,
  HeroCareer,
  HeroCareerInput,
  HeroPath,
  HeroSheet,
  ItemBonus,
  ManualHeroSave,
  ManualSaveActionResult,
  ManualSaveResult,
  StashActionResult,
  StashEntry
} from '../models/hero.models';

const STORAGE_KEY = 'gamebook-character-sheet.hero';
const MANUAL_SAVES_STORAGE_KEY = 'gamebook-character-sheet.manual-saves';
const MAX_MANUAL_SAVES = 5;
const MAX_STASH_ITEMS = 4;

@Injectable({ providedIn: 'root' })
export class HeroStoreService {
  private readonly storage = this.getStorage();
  private readonly heroState = signal<HeroSheet>(this.readInitialState());
  private readonly manualSavesState = signal<ManualHeroSave[]>(this.readManualSaves());

  readonly maxManualSaves = MAX_MANUAL_SAVES;
  readonly maxStashItems = MAX_STASH_ITEMS;
  readonly hero = this.heroState.asReadonly();
  readonly manualSaves = this.manualSavesState.asReadonly();
  readonly abilities = signal<AbilityDefinition[]>(GENERATED_ABILITIES).asReadonly();
  readonly socketBonusOptions = signal<ItemBonus[]>([]).asReadonly();

  readonly backpackSlotsRemaining = computed(() => Math.max(0, 5 - this.hero().backpack.length));
  readonly stashSlotsRemaining = computed(() =>
    Math.max(0, this.maxStashItems - this.hero().stash.length)
  );
  readonly manualSaveSlotsRemaining = computed(() =>
    Math.max(0, this.maxManualSaves - this.manualSaves().length)
  );
  readonly attributeBonusTotals = computed<Record<CoreAttributeKey, number>>(() =>
    Object.values(this.hero().equipment.slots).reduce(
      (totals, item) => {
        if (!item) {
          return totals;
        }

        return {
          speed: totals.speed + this.getItemAttributeBonus(item, 'speed'),
          brawn: totals.brawn + this.getItemAttributeBonus(item, 'brawn'),
          magic: totals.magic + this.getItemAttributeBonus(item, 'magic'),
          armour: totals.armour + this.getItemAttributeBonus(item, 'armour')
        };
      },
      { speed: 0, brawn: 0, magic: 0, armour: 0 }
    )
  );
  readonly totalAttributes = computed(() => {
    const hero = this.hero();
    const base = hero.attributes;
    const bonusTotals = this.attributeBonusTotals();

    return {
      speed: base.speed + bonusTotals.speed,
      brawn: base.brawn + bonusTotals.brawn,
      magic: base.magic + bonusTotals.magic,
      armour: base.armour + bonusTotals.armour,
      health: `${base.health.current}/${base.health.max}`
    };
  });

  readonly currentCareer = computed(() => this.hero().career);

  readonly activeAbilities = computed(() => {
    return this.activeAbilityEntries().map((entry) => entry.ability);
  });
  readonly activeAbilityEntries = computed<ActiveAbilityEntry[]>(() => {
    const originMap = new Map<string, ActiveAbilityOrigin[]>();
    const hero = this.hero();
    const currentCareer = this.currentCareer();

    this.addAbilityOrigins(hero.abilities.heroAbilityIds, originMap, [
      { kind: 'hero', sourceId: hero.id, sourceName: 'Hero' }
    ]);

    if (currentCareer) {
      this.addAbilityOrigins(currentCareer.abilityIds, originMap, [
        { kind: 'career', sourceId: 'custom-career', sourceName: currentCareer.name }
      ]);
    }

    Object.values(this.hero().equipment.slots).forEach((item) => {
      if (!item) {
        return;
      }

      this.addAbilityOrigins(item.grantedAbilityIds, originMap, [
        { kind: 'item', sourceId: item.id, sourceName: item.name, slot: item.slot }
      ]);

      (item.socketBonuses ?? []).forEach((bonus) => {
        this.addAbilityOrigins(bonus.grantedAbilityIds ?? [], originMap, [
          {
            kind: 'socket',
            sourceId: bonus.id,
            sourceName: bonus.name,
            slot: item.slot,
            parentItemName: item.name
          }
        ]);
      });
    });

    this.hero().backpack.forEach((item) => {
      this.addAbilityOrigins(item.grantedAbilityIds, originMap, [
        { kind: 'backpack', sourceId: item.id, sourceName: item.name }
      ]);
    });

    this.addAbilityOrigins(this.hero().abilities.activeSetAbilityIds, originMap, [
      { kind: 'set', sourceId: 'active-set', sourceName: 'Set bonus' }
    ]);

    return this.abilities()
      .filter((ability) => originMap.has(ability.id))
      .map((ability) => ({ ability, origins: originMap.get(ability.id) ?? [] }));
  });

  readonly currentCareerAbilities = computed(() => {
    const currentCareer = this.currentCareer();

    if (!currentCareer) {
      return [];
    }

    const ids = new Set(currentCareer.abilityIds);
    return this.abilities().filter((ability) => ids.has(ability.id));
  });

  constructor() {
    effect(() => {
      this.storage?.setItem(STORAGE_KEY, JSON.stringify(this.hero()));
    });
    effect(() => {
      this.storage?.setItem(MANUAL_SAVES_STORAGE_KEY, JSON.stringify(this.manualSaves()));
    });
  }

  updateHeroName(value: string): boolean {
    if (value === this.hero().name) {
      return false;
    }

    this.patchHero({ name: value });
    return true;
  }

  updatePath(path: HeroPath): void {
    this.patchHero({ path });
    this.addHistory('path', `Path set to ${path}.`);
  }

  setCareer(input: HeroCareerInput): boolean {
    const career = this.normalizeCareerInput(input);

    if (!career || this.sameCareer(career, this.hero().career)) {
      return false;
    }

    this.heroState.update((hero) =>
      this.syncDerivedAbilities({
        ...hero,
        career,
        updatedAt: new Date().toISOString()
      })
    );
    this.addHistory('career', `Career set to ${career.name}.`);
    return true;
  }

  clearCareer(): boolean {
    if (!this.hero().career) {
      return false;
    }

    this.heroState.update((hero) =>
      this.syncDerivedAbilities({
        ...hero,
        career: undefined,
        updatedAt: new Date().toISOString()
      })
    );
    this.addHistory('career', 'Career cleared.');
    return true;
  }

  addHeroAbility(abilityId: string): boolean {
    const ability = GENERATED_ABILITIES.find((candidate) => candidate.id === abilityId);
    const heroAbilityIds = this.hero().abilities.heroAbilityIds;

    if (!ability || heroAbilityIds.includes(abilityId)) {
      return false;
    }

    this.patchHero({
      abilities: {
        ...this.hero().abilities,
        heroAbilityIds: [...heroAbilityIds, abilityId]
      }
    });
    this.addHistory('ability', `${ability.name} added to the hero.`);
    return true;
  }

  removeHeroAbility(abilityId: string): boolean {
    const ability = GENERATED_ABILITIES.find((candidate) => candidate.id === abilityId);
    const heroAbilityIds = this.hero().abilities.heroAbilityIds;

    if (!ability || !heroAbilityIds.includes(abilityId)) {
      return false;
    }

    this.patchHero({
      abilities: {
        ...this.hero().abilities,
        heroAbilityIds: heroAbilityIds.filter((candidate) => candidate !== abilityId)
      }
    });
    this.addHistory('ability', `${ability.name} removed from the hero.`);
    return true;
  }

  setGold(amount: number): boolean {
    const nextValue = this.normalizeGold(amount);

    if (nextValue === null || nextValue === this.hero().gold) {
      return false;
    }

    this.patchHero({ gold: nextValue });
    this.addHistory('gold', `Gold set to ${nextValue}.`);
    return true;
  }

  addCodeWord(value: string): boolean {
    const codeWord = this.normalizeCodeWord(value);

    if (!codeWord || this.hasCodeWord(codeWord)) {
      return false;
    }

    this.patchHero({ codeWords: [...this.hero().codeWords, codeWord] });
    this.addHistory('codeWords', `Code word added: ${codeWord}.`);
    return true;
  }

  removeCodeWord(value: string): boolean {
    const codeWord = this.normalizeCodeWord(value);
    const existingCodeWord = this.findCodeWord(codeWord);

    if (!codeWord || !existingCodeWord) {
      return false;
    }

    this.patchHero({
      codeWords: this.hero().codeWords.filter(
        (candidate) => candidate.toLowerCase() !== codeWord.toLowerCase()
      )
    });
    this.addHistory('codeWords', `Code word removed: ${existingCodeWord}.`);
    return true;
  }

  updateHeroNotes(value: string): boolean {
    if (value === this.hero().notes) {
      return false;
    }

    this.patchHero({ notes: value });
    return true;
  }

  adjustAttribute(attribute: CoreAttributeKey, amount: number): boolean {
    const currentValue = this.hero().attributes[attribute];
    const nextValue = Math.max(0, currentValue + amount);

    if (nextValue === currentValue) {
      return false;
    }

    this.heroState.update((hero) => ({
      ...hero,
      attributes: {
        ...hero.attributes,
        [attribute]: nextValue
      },
      updatedAt: new Date().toISOString()
    }));

    this.addHistory(
      'attribute',
      `${attribute} ${amount >= 0 ? 'increased' : 'decreased'} by ${Math.abs(amount)}.`
    );
    return true;
  }

  adjustMaximumHealth(amount: number): boolean {
    if (!Number.isFinite(amount)) {
      return false;
    }

    const currentMaximum = this.hero().attributes.health.max;
    const nextMaximum = Math.max(1, currentMaximum + Math.trunc(amount));
    const change = nextMaximum - currentMaximum;

    if (change === 0) {
      return false;
    }

    this.heroState.update((hero) => ({
      ...hero,
      attributes: {
        ...hero.attributes,
        health: {
          current: Math.min(hero.attributes.health.current, nextMaximum),
          max: nextMaximum
        }
      },
      updatedAt: new Date().toISOString()
    }));
    this.addHistory(
      'attribute',
      `Maximum health ${change > 0 ? 'increased' : 'decreased'} by ${Math.abs(change)}.`
    );
    return true;
  }

  adjustCombatHealth(amount: number): boolean {
    if (!Number.isFinite(amount)) {
      return false;
    }

    const health = this.hero().attributes.health;
    const nextCurrent = Math.max(0, Math.min(health.max, health.current + Math.trunc(amount)));
    const change = nextCurrent - health.current;

    if (change === 0) {
      return false;
    }

    this.heroState.update((hero) => ({
      ...hero,
      attributes: {
        ...hero.attributes,
        health: {
          ...hero.attributes.health,
          current: nextCurrent
        }
      },
      updatedAt: new Date().toISOString()
    }));
    this.addHistory(
      'attribute',
      `Health ${change > 0 ? 'recovered' : 'lost'} by ${Math.abs(change)}.`
    );
    return true;
  }

  saveEquippedItem(slot: string, input: EquipmentItemInput): boolean {
    const normalized = this.normalizeEquipmentInput(input);

    if (!isEquipmentSlotKey(slot) || !normalized) {
      return false;
    }

    const existingItem = this.hero().equipment.slots[slot];
    const nextItem: EquippedItem = {
      id: existingItem?.id ?? `${slot}-${this.createId()}`,
      name: normalized.name,
      slot,
      bonuses: normalized.bonuses,
      grantedAbilityIds: normalized.grantedAbilityIds,
      socketBonuses: existingItem?.socketBonuses ?? [],
      setId: existingItem?.setId,
      notes: normalized.notes
    };

    this.heroState.update((hero) =>
      this.syncDerivedAbilities({
        ...hero,
        equipment: {
          slots: {
            ...hero.equipment.slots,
            [slot]: nextItem
          }
        },
        updatedAt: new Date().toISOString()
      })
    );

    this.addHistory(
      'equipment',
      existingItem
        ? `${getEquipmentSlotLabel(slot)} updated to ${nextItem.name}.`
        : `${nextItem.name} equipped in ${getEquipmentSlotLabel(slot)}.`
    );
    return true;
  }

  unequipItem(slot: string): boolean {
    if (!isEquipmentSlotKey(slot)) {
      return false;
    }

    const item = this.hero().equipment.slots[slot];

    if (!item) {
      return false;
    }

    this.heroState.update((hero) =>
      this.syncDerivedAbilities({
        ...hero,
        equipment: {
          slots: {
            ...hero.equipment.slots,
            [slot]: null
          }
        },
        updatedAt: new Date().toISOString()
      })
    );

    this.addHistory('equipment', `${item.name} removed from ${getEquipmentSlotLabel(slot)}.`);
    return true;
  }

  addBackpackItem(input: BackpackItemInput): boolean {
    if (this.hero().backpack.length >= 5) {
      return false;
    }

    const normalized = this.normalizeBackpackInput(input);

    if (!normalized) {
      return false;
    }

    const nextItem: BackpackItem = {
      id: `backpack-${this.createId()}`,
      ...normalized
    };

    this.patchHero({
      backpack: [...this.hero().backpack, nextItem]
    });

    this.addHistory('backpack', `${nextItem.name} added to the backpack.`);
    return true;
  }

  updateBackpackItem(itemId: string, input: BackpackItemInput): boolean {
    const currentItem = this.hero().backpack.find((candidate) => candidate.id === itemId);
    const normalized = this.normalizeBackpackInput(input);

    if (!currentItem || !normalized) {
      return false;
    }

    this.patchHero({
      backpack: this.hero().backpack.map((candidate) =>
        candidate.id === itemId
          ? {
              id: candidate.id,
              ...normalized
            }
          : candidate
      )
    });

    this.addHistory('backpack', `${normalized.name} updated in the backpack.`);
    return true;
  }

  removeBackpackItem(itemId: string): boolean {
    const item = this.hero().backpack.find((candidate) => candidate.id === itemId);

    if (!item) {
      return false;
    }

    this.patchHero({
      backpack: this.hero().backpack.filter((candidate) => candidate.id !== itemId)
    });

    this.addHistory('backpack', `${item.name} removed from the backpack.`);
    return true;
  }

  consumeBackpackItem(itemId: string): boolean {
    const item = this.hero().backpack.find((candidate) => candidate.id === itemId);
    const charges = item?.charges;

    if (
      !item ||
      item.kind !== 'consumable' ||
      typeof charges !== 'number' ||
      !Number.isInteger(charges) ||
      charges <= 0
    ) {
      return false;
    }

    const remainingCharges = charges - 1;

    this.patchHero({
      backpack:
        remainingCharges === 0
          ? this.hero().backpack.filter((candidate) => candidate.id !== itemId)
          : this.hero().backpack.map((candidate) =>
              candidate.id === itemId ? { ...candidate, charges: remainingCharges } : candidate
            )
    });

    this.addHistory(
      'backpack',
      remainingCharges === 0
        ? `${item.name} used and removed from the backpack.`
        : `${item.name} used. ${remainingCharges} ${remainingCharges === 1 ? 'use' : 'uses'} remaining.`
    );
    return true;
  }

  stashEquipmentItem(slot: string): StashActionResult {
    if (!isEquipmentSlotKey(slot)) {
      return { ok: false, message: 'That equipment slot no longer exists.' };
    }

    const item = this.hero().equipment.slots[slot];

    if (!item) {
      return { ok: false, message: 'No item is equipped in that slot.' };
    }

    if (this.hero().stash.length >= this.maxStashItems) {
      return { ok: false, message: 'The safe house can only hold four objects.' };
    }

    const entry = this.createEquipmentStashEntry(item);

    this.heroState.update((hero) =>
      this.syncDerivedAbilities({
        ...hero,
        equipment: {
          slots: {
            ...hero.equipment.slots,
            [slot]: null
          }
        },
        stash: [entry, ...hero.stash],
        updatedAt: new Date().toISOString()
      })
    );

    this.addHistory('stash', `${item.name} stored in the safe house.`);
    return { ok: true };
  }

  stashBackpackItem(itemId: string): StashActionResult {
    const item = this.hero().backpack.find((candidate) => candidate.id === itemId);

    if (!item) {
      return { ok: false, message: 'That backpack item was not found.' };
    }

    if (this.hero().stash.length >= this.maxStashItems) {
      return { ok: false, message: 'The safe house can only hold four objects.' };
    }

    const entry = this.createBackpackStashEntry(item);

    this.patchHero({
      backpack: this.hero().backpack.filter((candidate) => candidate.id !== itemId),
      stash: [entry, ...this.hero().stash]
    });

    this.addHistory('stash', `${item.name} stored in the safe house.`);
    return { ok: true };
  }

  deleteStashItem(stashId: string): StashActionResult {
    const entry = this.hero().stash.find((candidate) => candidate.id === stashId);

    if (!entry) {
      return { ok: false, message: 'That safe house item was not found.' };
    }

    this.patchHero({
      stash: this.hero().stash.filter((candidate) => candidate.id !== stashId)
    });

    this.addHistory('stash', `${entry.item.name} removed from the safe house.`);
    return { ok: true };
  }

  reequipStashItem(stashId: string): StashActionResult {
    const entry = this.hero().stash.find((candidate) => candidate.id === stashId);

    if (!entry) {
      return { ok: false, message: 'That safe house item was not found.' };
    }

    if (entry.itemType === 'backpack') {
      return this.reequipBackpackStashItem(entry);
    }

    return this.reequipEquipmentStashItem(entry);
  }

  attachSocketBonus(slot: string, bonusId: string): void {
    if (!isEquipmentSlotKey(slot)) {
      return;
    }

    const bonus = this.socketBonusOptions().find((candidate) => candidate.id === bonusId);
    const item = this.hero().equipment.slots[slot];

    if (!bonus || !item) {
      return;
    }

    const existingBonuses = item.socketBonuses ?? [];

    if (
      existingBonuses.length >= 3 ||
      existingBonuses.some((candidate) => candidate.id === bonus.id)
    ) {
      return;
    }

    this.heroState.update((hero) => {
      const target = hero.equipment.slots[slot];

      if (!target) {
        return hero;
      }

      const nextHero = {
        ...hero,
        equipment: {
          slots: {
            ...hero.equipment.slots,
            [slot]: {
              ...target,
              socketBonuses: [...(target.socketBonuses ?? []), bonus]
            }
          }
        },
        updatedAt: new Date().toISOString()
      };

      return this.syncDerivedAbilities(nextHero);
    });

    this.addHistory('equipment', `${bonus.name} attached to ${item.name}.`);
  }

  removeSocketBonus(slot: string, bonusId: string): void {
    if (!isEquipmentSlotKey(slot)) {
      return;
    }

    const item = this.hero().equipment.slots[slot];
    const bonus = item?.socketBonuses?.find((candidate) => candidate.id === bonusId);

    if (!item || !bonus) {
      return;
    }

    this.heroState.update((hero) => {
      const target = hero.equipment.slots[slot];

      if (!target) {
        return hero;
      }

      const nextHero = {
        ...hero,
        equipment: {
          slots: {
            ...hero.equipment.slots,
            [slot]: {
              ...target,
              socketBonuses: (target.socketBonuses ?? []).filter(
                (candidate) => candidate.id !== bonusId
              )
            }
          }
        },
        updatedAt: new Date().toISOString()
      };

      return this.syncDerivedAbilities(nextHero);
    });

    this.addHistory('equipment', `${bonus.name} removed from ${item.name}.`);
  }

  exportHero(): string {
    return JSON.stringify(this.hero(), null, 2);
  }

  importHero(serializedHero: string): { ok: true } | { ok: false; message: string } {
    try {
      const parsed = JSON.parse(serializedHero) as unknown;

      if (!this.isValidHeroSheet(parsed)) {
        return { ok: false, message: 'That JSON does not match the hero sheet structure yet.' };
      }

      const nextHero = this.mergeHeroWithDefaults(parsed, new Date().toISOString());

      this.heroState.set(this.syncDerivedAbilities(nextHero));
      this.addHistory('ability', 'Hero sheet imported from JSON.');
      return { ok: true };
    } catch {
      return { ok: false, message: 'The import JSON could not be parsed.' };
    }
  }

  resetHero(): void {
    this.heroState.set(this.syncDerivedAbilities(createDefaultHero()));
  }

  createManualSave(name: string): ManualSaveResult {
    const normalizedName = name.trim();

    if (!normalizedName) {
      return { ok: false, message: 'Manual save name is required.' };
    }

    const normalizedKey = normalizedName.toLowerCase();
    const existingSave = this.manualSaves().find(
      (save) => save.name.trim().toLowerCase() === normalizedKey
    );

    if (!existingSave && this.manualSaves().length >= this.maxManualSaves) {
      return {
        ok: false,
        message: 'You can keep up to five manual saves. Delete one before creating another.'
      };
    }

    const now = new Date().toISOString();
    const nextSave: ManualHeroSave = {
      id: existingSave?.id ?? `manual-save-${this.createId()}`,
      name: normalizedName,
      hero: this.cloneHero(this.hero()),
      createdAt: existingSave?.createdAt ?? now,
      updatedAt: now
    };

    this.manualSavesState.update((saves) =>
      existingSave
        ? saves.map((save) => (save.id === existingSave.id ? nextSave : save))
        : [nextSave, ...saves]
    );

    return { ok: true, save: nextSave, overwritten: Boolean(existingSave) };
  }

  loadManualSave(id: string): ManualSaveActionResult {
    const save = this.manualSaves().find((candidate) => candidate.id === id);

    if (!save) {
      return { ok: false, message: 'Manual save was not found.' };
    }

    this.heroState.set(this.syncDerivedAbilities(this.cloneHero(save.hero)));
    return { ok: true };
  }

  deleteManualSave(id: string): ManualSaveActionResult {
    const existingSave = this.manualSaves().find((save) => save.id === id);

    if (!existingSave) {
      return { ok: false, message: 'Manual save was not found.' };
    }

    this.manualSavesState.update((saves) => saves.filter((save) => save.id !== id));
    return { ok: true };
  }

  private reequipBackpackStashItem(
    entry: StashEntry & { itemType: 'backpack' }
  ): StashActionResult {
    if (this.hero().backpack.length >= 5) {
      return { ok: false, message: 'The backpack is full. Free a slot before re-equipping this.' };
    }

    this.patchHero({
      backpack: [...this.hero().backpack, structuredClone(entry.item)],
      stash: this.hero().stash.filter((candidate) => candidate.id !== entry.id)
    });

    this.addHistory('stash', `${entry.item.name} returned to the backpack.`);
    return { ok: true };
  }

  private reequipEquipmentStashItem(
    entry: StashEntry & { itemType: 'equipment' }
  ): StashActionResult {
    const slot = entry.item.slot;

    if (!isEquipmentSlotKey(slot)) {
      return { ok: false, message: 'That equipment slot no longer exists.' };
    }

    const equippedItem = this.hero().equipment.slots[slot];
    const replacementEntry = equippedItem ? this.createEquipmentStashEntry(equippedItem) : null;

    this.heroState.update((hero) => {
      const remainingStash = hero.stash.filter((candidate) => candidate.id !== entry.id);
      const nextStash = replacementEntry ? [replacementEntry, ...remainingStash] : remainingStash;

      return this.syncDerivedAbilities({
        ...hero,
        equipment: {
          slots: {
            ...hero.equipment.slots,
            [slot]: {
              ...structuredClone(entry.item),
              slot
            }
          }
        },
        stash: nextStash,
        updatedAt: new Date().toISOString()
      });
    });

    this.addHistory(
      'stash',
      equippedItem
        ? `${entry.item.name} re-equipped in ${getEquipmentSlotLabel(slot)}; ${equippedItem.name} moved to the safe house.`
        : `${entry.item.name} re-equipped in ${getEquipmentSlotLabel(slot)}.`
    );
    return { ok: true };
  }

  private createEquipmentStashEntry(item: EquippedItem): StashEntry & { itemType: 'equipment' } {
    return {
      id: `stash-${this.createId()}`,
      itemType: 'equipment',
      item: structuredClone(item),
      storedAt: new Date().toISOString()
    };
  }

  private createBackpackStashEntry(item: BackpackItem): StashEntry & { itemType: 'backpack' } {
    return {
      id: `stash-${this.createId()}`,
      itemType: 'backpack',
      item: structuredClone(item),
      storedAt: new Date().toISOString()
    };
  }

  private patchHero(patch: Partial<HeroSheet>): void {
    this.heroState.update((hero) =>
      this.syncDerivedAbilities({
        ...hero,
        ...patch,
        updatedAt: new Date().toISOString()
      })
    );
  }

  private addHistory(type: HeroSheet['history'][number]['type'], message: string): void {
    this.heroState.update((hero) => ({
      ...hero,
      history: [
        {
          id: this.createId(),
          type,
          message,
          createdAt: new Date().toISOString()
        },
        ...hero.history
      ].slice(0, 20),
      updatedAt: new Date().toISOString()
    }));
  }

  private readInitialState(): HeroSheet {
    const saved = this.storage?.getItem(STORAGE_KEY);

    if (!saved) {
      return createDefaultHero();
    }

    try {
      const parsed = JSON.parse(saved) as unknown;
      return this.isValidHeroSheet(parsed)
        ? this.syncDerivedAbilities(this.mergeHeroWithDefaults(parsed, parsed.updatedAt))
        : createDefaultHero();
    } catch {
      return createDefaultHero();
    }
  }

  private readManualSaves(): ManualHeroSave[] {
    const saved = this.storage?.getItem(MANUAL_SAVES_STORAGE_KEY);

    if (!saved) {
      return [];
    }

    try {
      const parsed = JSON.parse(saved) as unknown;

      if (!Array.isArray(parsed)) {
        return [];
      }

      const manualSaves = parsed.filter((save): save is ManualHeroSave =>
        this.isValidManualHeroSave(save)
      );

      if (manualSaves.length !== parsed.length) {
        return [];
      }

      return manualSaves.slice(0, this.maxManualSaves).map((save) => ({
        ...save,
        hero: this.syncDerivedAbilities(this.mergeHeroWithDefaults(save.hero, save.hero.updatedAt))
      }));
    } catch {
      return [];
    }
  }

  private mergeHeroWithDefaults(parsed: HeroSheet, updatedAt: string | undefined): HeroSheet {
    const defaults = createDefaultHero(updatedAt);

    return {
      ...defaults,
      ...parsed,
      attributes: {
        ...defaults.attributes,
        ...parsed.attributes,
        health: {
          ...defaults.attributes.health,
          ...parsed.attributes?.health
        }
      },
      equipment: {
        slots: this.normalizeEquipmentSlots(parsed.equipment?.slots, defaults.equipment.slots)
      },
      abilities: {
        ...defaults.abilities,
        ...parsed.abilities,
        heroAbilityIds: this.normalizeHeroAbilityIds(parsed.abilities?.heroAbilityIds)
      },
      backpack: this.normalizeBackpackItems(parsed.backpack),
      stash: this.normalizeStashEntries(parsed.stash),
      codeWords: this.normalizeCodeWords(parsed.codeWords),
      notes: typeof parsed.notes === 'string' ? parsed.notes : defaults.notes,
      career: this.normalizeCareer(parsed.career),
      history: parsed.history ?? defaults.history,
      updatedAt: updatedAt ?? defaults.updatedAt
    };
  }

  private normalizeEquipmentSlots(
    value: unknown,
    defaults: HeroSheet['equipment']['slots']
  ): HeroSheet['equipment']['slots'] {
    const slots: HeroSheet['equipment']['slots'] = { ...defaults };

    if (!this.isRecord(value)) {
      return slots;
    }

    EQUIPMENT_SLOT_DEFINITIONS.forEach(({ key }) => {
      const item = value[key];

      slots[key] = this.isValidEquippedItem(item)
        ? {
            ...item,
            slot: key
          }
        : slots[key];
    });

    return slots;
  }

  private normalizeCareer(value: unknown): HeroCareer | undefined {
    if (!this.isRecord(value) || typeof value['name'] !== 'string') {
      return undefined;
    }

    const abilityIds = Array.isArray(value['abilityIds'])
      ? value['abilityIds'].filter(
          (abilityId): abilityId is string => typeof abilityId === 'string'
        )
      : [];

    return this.normalizeCareerInput({ name: value['name'], abilityIds }) ?? undefined;
  }

  private normalizeCareerInput(input: HeroCareerInput): HeroCareer | null {
    const name = input.name.trim();

    if (!name) {
      return null;
    }

    const validIds = new Set(GENERATED_ABILITIES.map((ability) => ability.id));
    const abilityIds = input.abilityIds.reduce<string[]>((ids, abilityId) => {
      if (!validIds.has(abilityId) || ids.includes(abilityId) || ids.length >= 2) {
        return ids;
      }

      return [...ids, abilityId];
    }, []);

    return { name, abilityIds };
  }

  private sameCareer(left: HeroCareer | undefined, right: HeroCareer | undefined): boolean {
    if (!left || !right) {
      return left === right;
    }

    return (
      left.name === right.name &&
      left.abilityIds.length === right.abilityIds.length &&
      left.abilityIds.every((abilityId, index) => abilityId === right.abilityIds[index])
    );
  }

  private normalizeStashEntries(value: unknown): StashEntry[] {
    if (!Array.isArray(value)) {
      return [];
    }

    return value
      .filter((entry): entry is StashEntry => this.isValidStashEntry(entry))
      .map((entry) =>
        entry.itemType === 'backpack'
          ? {
              ...entry,
              item: this.normalizeBackpackItem(entry.item)
            }
          : entry
      )
      .slice(0, this.maxStashItems);
  }

  private normalizeBackpackItems(value: unknown): BackpackItem[] {
    if (!Array.isArray(value)) {
      return [];
    }

    return value
      .filter((item): item is BackpackItem => this.isValidBackpackItem(item))
      .slice(0, 5)
      .map((item) => this.normalizeBackpackItem(item));
  }

  private normalizeBackpackItem(item: BackpackItem): BackpackItem {
    const { charges, ...itemWithoutCharges } = item;

    return {
      ...itemWithoutCharges,
      ...(item.kind === 'consumable' && charges !== undefined ? { charges } : {}),
      grantedAbilityIds: this.normalizeAbilityIds(
        Array.isArray(item.grantedAbilityIds) ? item.grantedAbilityIds : []
      )
    };
  }

  private normalizeCodeWords(value: unknown): string[] {
    if (!Array.isArray(value)) {
      return [];
    }

    const seen = new Set<string>();
    const codeWords: string[] = [];

    value.forEach((candidate) => {
      const codeWord = typeof candidate === 'string' ? this.normalizeCodeWord(candidate) : '';
      const key = codeWord.toLowerCase();

      if (!codeWord || seen.has(key)) {
        return;
      }

      seen.add(key);
      codeWords.push(codeWord);
    });

    return codeWords;
  }

  private syncDerivedAbilities(hero: HeroSheet): HeroSheet {
    const equipmentAbilityIds = Object.values(hero.equipment.slots).flatMap((item) =>
      item
        ? [
            ...item.grantedAbilityIds,
            ...(item.socketBonuses ?? []).flatMap((bonus) => bonus.grantedAbilityIds ?? [])
          ]
        : []
    );
    const backpackAbilityIds = hero.backpack.flatMap((item) => item.grantedAbilityIds);

    return {
      ...hero,
      abilities: {
        ...hero.abilities,
        careerAbilityIds: [...(hero.career?.abilityIds ?? [])],
        itemAbilityIds: [...new Set([...equipmentAbilityIds, ...backpackAbilityIds])],
        heroAbilityIds: this.normalizeHeroAbilityIds(hero.abilities.heroAbilityIds)
      }
    };
  }

  private addAbilityOrigins(
    abilityIds: readonly string[],
    originMap: Map<string, ActiveAbilityOrigin[]>,
    origins: ActiveAbilityOrigin[]
  ): void {
    abilityIds.forEach((abilityId) => {
      const existing = originMap.get(abilityId) ?? [];
      originMap.set(abilityId, [...existing, ...origins]);
    });
  }

  private getItemAttributeBonus(item: EquippedItem, attribute: CoreAttributeKey): number {
    const itemBonus = item.bonuses?.[attribute] ?? 0;
    const socketBonus = (item.socketBonuses ?? []).reduce(
      (total, bonus) => total + (bonus.attributeBonuses?.[attribute] ?? 0),
      0
    );

    return itemBonus + socketBonus;
  }

  private normalizeGold(amount: number): number | null {
    if (!Number.isFinite(amount)) {
      return null;
    }

    return Math.max(0, Math.trunc(amount));
  }

  private normalizeCodeWord(value: string): string {
    return value.trim();
  }

  private hasCodeWord(value: string): boolean {
    return Boolean(this.findCodeWord(value));
  }

  private findCodeWord(value: string): string | undefined {
    const key = value.toLowerCase();
    return this.hero().codeWords.find((codeWord) => codeWord.toLowerCase() === key);
  }

  private isValidHeroSheet(value: unknown): value is HeroSheet {
    if (!this.isRecord(value)) {
      return false;
    }

    return (
      typeof value['name'] === 'string' &&
      this.isRecord(value['attributes']) &&
      Array.isArray(value['backpack'])
    );
  }

  private isValidManualHeroSave(value: unknown): value is ManualHeroSave {
    if (!this.isRecord(value)) {
      return false;
    }

    return (
      typeof value['id'] === 'string' &&
      typeof value['name'] === 'string' &&
      typeof value['createdAt'] === 'string' &&
      typeof value['updatedAt'] === 'string' &&
      this.isValidHeroSheet(value['hero'])
    );
  }

  private isValidStashEntry(value: unknown): value is StashEntry {
    if (!this.isRecord(value)) {
      return false;
    }

    const itemType = value['itemType'];

    return (
      typeof value['id'] === 'string' &&
      typeof value['storedAt'] === 'string' &&
      ((itemType === 'equipment' && this.isValidEquippedItem(value['item'])) ||
        (itemType === 'backpack' && this.isValidBackpackItem(value['item'])))
    );
  }

  private isValidEquippedItem(value: unknown): value is EquippedItem {
    if (!this.isRecord(value)) {
      return false;
    }

    return (
      typeof value['id'] === 'string' &&
      typeof value['name'] === 'string' &&
      typeof value['slot'] === 'string' &&
      Array.isArray(value['grantedAbilityIds'])
    );
  }

  private isValidBackpackItem(value: unknown): value is BackpackItem {
    if (!this.isRecord(value)) {
      return false;
    }

    return (
      typeof value['id'] === 'string' &&
      typeof value['name'] === 'string' &&
      (value['kind'] === 'consumable' || value['kind'] === 'quest' || value['kind'] === 'misc')
    );
  }

  private isRecord(value: unknown): value is Record<string, unknown> {
    return typeof value === 'object' && value !== null;
  }

  private cloneHero(hero: HeroSheet): HeroSheet {
    return structuredClone(hero);
  }

  private getStorage(): Storage | null {
    if (typeof globalThis === 'undefined' || !('localStorage' in globalThis)) {
      return null;
    }

    return globalThis.localStorage;
  }

  private createId(): string {
    if (
      typeof globalThis !== 'undefined' &&
      'crypto' in globalThis &&
      'randomUUID' in globalThis.crypto
    ) {
      return globalThis.crypto.randomUUID();
    }

    return `entry-${Date.now()}-${Math.random().toString(16).slice(2)}`;
  }

  private normalizeEquipmentInput(input: EquipmentItemInput): EquipmentItemInput | null {
    const name = input.name.trim();

    if (!name) {
      return null;
    }

    const bonuses = Object.fromEntries(
      Object.entries(input.bonuses ?? {}).filter(([, value]) => Boolean(value))
    ) as EquipmentItemInput['bonuses'];
    const grantedAbilityIds = this.normalizeAbilityIds(input.grantedAbilityIds);
    const notes = input.notes?.trim() || undefined;

    return {
      name,
      bonuses: bonuses && Object.keys(bonuses).length ? bonuses : undefined,
      grantedAbilityIds: grantedAbilityIds ?? [],
      notes
    };
  }

  private normalizeBackpackInput(input: BackpackItemInput): BackpackItemInput | null {
    const name = input.name.trim();

    if (!name) {
      return null;
    }

    return {
      name,
      kind: input.kind,
      ...(input.kind === 'consumable' && input.charges !== undefined
        ? { charges: input.charges }
        : {}),
      grantedAbilityIds: this.normalizeAbilityIds(input.grantedAbilityIds),
      notes: input.notes?.trim() || undefined
    };
  }

  private normalizeAbilityIds(value: readonly unknown[] | undefined): string[] {
    if (!Array.isArray(value)) {
      return [];
    }

    return [
      ...new Set(
        value.filter(
          (candidate): candidate is string => typeof candidate === 'string' && candidate.length > 0
        )
      )
    ];
  }

  private normalizeHeroAbilityIds(value: readonly unknown[] | undefined): string[] {
    const validIds = new Set(GENERATED_ABILITIES.map((ability) => ability.id));

    return this.normalizeAbilityIds(value).filter((abilityId) => validIds.has(abilityId));
  }
}
