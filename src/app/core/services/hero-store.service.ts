import { computed, effect, Injectable, signal } from '@angular/core';
import { ABILITIES, CAREERS, INITIAL_HERO } from '../data/seed-data';
import { AbilityDefinition, CareerDefinition, HeroPath, HeroSheet } from '../models/hero.models';

const STORAGE_KEY = 'gamebook-character-sheet.hero';

@Injectable({ providedIn: 'root' })
export class HeroStoreService {
  private readonly storage = this.getStorage();
  private readonly heroState = signal<HeroSheet>(this.readInitialState());

  readonly hero = this.heroState.asReadonly();
  readonly careers = signal<CareerDefinition[]>(CAREERS).asReadonly();
  readonly abilities = signal<AbilityDefinition[]>(ABILITIES).asReadonly();

  readonly backpackSlotsRemaining = computed(() => Math.max(0, 5 - this.hero().backpack.length));
  readonly availableCareers = computed(() => {
    const path = this.hero().path;

    if (path === 'traveller') {
      return [];
    }

    return this.careers().filter((career) => career.path === path);
  });
  readonly totalAttributes = computed(() => {
    const hero = this.hero();
    const base = hero.attributes;
    const bonusTotals = Object.values(hero.equipment.slots).reduce(
      (totals, item) => {
        if (!item?.bonuses) {
          return totals;
        }

        return {
          speed: totals.speed + (item.bonuses.speed ?? 0),
          brawn: totals.brawn + (item.bonuses.brawn ?? 0),
          magic: totals.magic + (item.bonuses.magic ?? 0),
          armour: totals.armour + (item.bonuses.armour ?? 0)
        };
      },
      { speed: 0, brawn: 0, magic: 0, armour: 0 }
    );

    return {
      speed: base.speed + bonusTotals.speed,
      brawn: base.brawn + bonusTotals.brawn,
      magic: base.magic + bonusTotals.magic,
      armour: base.armour + bonusTotals.armour,
      health: `${base.health.current}/${base.health.max}`
    };
  });

  readonly currentCareer = computed(() => {
    const careerId = this.hero().careerId;
    return this.careers().find((career) => career.id === careerId);
  });

  readonly activeAbilities = computed(() => {
    const hero = this.hero();
    const ids = new Set([
      ...hero.abilities.careerAbilityIds,
      ...hero.abilities.itemAbilityIds,
      ...hero.abilities.activeSetAbilityIds
    ]);

    return this.abilities().filter((ability) => ids.has(ability.id));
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
  }

  updatePath(path: HeroPath): void {
    this.heroState.update((hero) => {
      const nextCareer = hero.careerId
        ? this.careers().find((career) => career.id === hero.careerId && career.path === path)
        : undefined;

      return {
        ...hero,
        path,
        careerId: nextCareer?.id,
        abilities: {
          ...hero.abilities,
          careerAbilityIds: nextCareer ? [...nextCareer.abilityIds] : []
        },
        updatedAt: new Date().toISOString()
      };
    });

    this.addHistory('path', `Path set to ${path}.`);
  }

  updateCareer(careerId: string | undefined): void {
    const career = this.availableCareers().find((candidate) => candidate.id === careerId);

    this.heroState.update((hero) => ({
      ...hero,
      careerId: career?.id,
      abilities: {
        ...hero.abilities,
        careerAbilityIds: career ? [...career.abilityIds] : []
      },
      updatedAt: new Date().toISOString()
    }));

    this.addHistory('career', career ? `Career changed to ${career.name}.` : 'Career cleared.');
  }

  adjustGold(amount: number): void {
    const nextValue = Math.max(0, this.hero().gold + amount);
    this.patchHero({ gold: nextValue });
    this.addHistory('gold', `Gold ${amount >= 0 ? 'increased' : 'decreased'} by ${Math.abs(amount)}.`);
  }

  adjustAttribute(attribute: 'speed' | 'brawn' | 'magic' | 'armour', amount: number): void {
    this.heroState.update((hero) => ({
      ...hero,
      attributes: {
        ...hero.attributes,
        [attribute]: Math.max(0, hero.attributes[attribute] + amount)
      },
      updatedAt: new Date().toISOString()
    }));

    this.addHistory('attribute', `${attribute} ${amount >= 0 ? 'increased' : 'decreased'} by ${Math.abs(amount)}.`);
  }

  adjustHealth(amount: number): void {
    this.heroState.update((hero) => ({
      ...hero,
      attributes: {
        ...hero.attributes,
        health: {
          ...hero.attributes.health,
          current: Math.max(0, Math.min(hero.attributes.health.max, hero.attributes.health.current + amount))
        }
      },
      updatedAt: new Date().toISOString()
    }));

    this.addHistory('attribute', `Health ${amount >= 0 ? 'recovered' : 'lost'} by ${Math.abs(amount)}.`);
  }

  exportHero(): string {
    return JSON.stringify(this.hero(), null, 2);
  }

  importHero(serializedHero: string): { ok: true } | { ok: false; message: string } {
    try {
      const parsed = JSON.parse(serializedHero) as Partial<HeroSheet>;

      if (!this.isValidHeroSheet(parsed)) {
        return { ok: false, message: 'That JSON does not match the hero sheet structure yet.' };
      }

      const nextHero: HeroSheet = {
        ...INITIAL_HERO,
        ...parsed,
        attributes: {
          ...INITIAL_HERO.attributes,
          ...parsed.attributes,
          health: {
            ...INITIAL_HERO.attributes.health,
            ...parsed.attributes?.health
          }
        },
        equipment: {
          slots: {
            ...INITIAL_HERO.equipment.slots,
            ...parsed.equipment?.slots
          }
        },
        abilities: {
          ...INITIAL_HERO.abilities,
          ...parsed.abilities
        },
        backpack: parsed.backpack ?? INITIAL_HERO.backpack,
        history: parsed.history ?? INITIAL_HERO.history,
        updatedAt: new Date().toISOString()
      };

      this.heroState.set(nextHero);
      this.addHistory('ability', 'Hero sheet imported from JSON.');
      return { ok: true };
    } catch {
      return { ok: false, message: 'The import JSON could not be parsed.' };
    }
  }

  resetHero(): void {
    this.heroState.set(INITIAL_HERO);
  }

  private patchHero(patch: Partial<HeroSheet>): void {
    this.heroState.update((hero) => ({
      ...hero,
      ...patch,
      updatedAt: new Date().toISOString()
    }));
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
      return INITIAL_HERO;
    }

    try {
      const parsed = JSON.parse(saved) as Partial<HeroSheet>;
      return this.isValidHeroSheet(parsed) ? ({ ...INITIAL_HERO, ...parsed } as HeroSheet) : INITIAL_HERO;
    } catch {
      return INITIAL_HERO;
    }
  }

  private isValidHeroSheet(value: Partial<HeroSheet> | null | undefined): value is HeroSheet {
    return !!value && typeof value === 'object' && typeof value.name === 'string' && !!value.attributes && Array.isArray(value.backpack);
  }

  private getStorage(): Storage | null {
    if (typeof globalThis === 'undefined' || !('localStorage' in globalThis)) {
      return null;
    }

    return globalThis.localStorage;
  }

  private createId(): string {
    if (typeof globalThis !== 'undefined' && 'crypto' in globalThis && 'randomUUID' in globalThis.crypto) {
      return globalThis.crypto.randomUUID();
    }

    return `entry-${Date.now()}-${Math.random().toString(16).slice(2)}`;
  }
}
