# Gamebook Character Sheet App

## Stack

- Framework: Angular 21.x
- Language: TypeScript 5.9+
- State model: Angular signals
- UI approach: standalone components with Angular Router
- Persistence: localStorage first
- Styling: CSS variables with a parchment-inspired theme

## Product Goal

Build a fast, mobile-friendly app for tracking a DestinyQuest-style gamebook hero sheet during play. The app should reduce pencil-and-paper overhead while keeping the experience tactile, readable, and easy to update during combat, quests, item management, and career progression.

## Ruleset Summary

The current design is based on [rules.md](/run/media/system/Stuff/Projects/test/docs/rules.md), [abilities.md](/run/media/system/Stuff/Projects/test/docs/abilities.md), and [combat.md](/run/media/system/Stuff/Projects/test/docs/combat.md).

- Five core attributes: `speed`, `brawn`, `magic`, `armour`, `health`
- Starting values: `speed 0`, `brawn 0`, `magic 0`, `armour 0`, `health 30`
- Gold is the main currency
- Equipment is constrained by named equipment boxes, with only one item equipped per box
- Backpack capacity is exactly five single-item spaces
- The safe house can store up to four extra equipment or backpack objects
- Every hero has a `path` and can have one `career`
- A hero can only have one career active at a time
- Setting a new career replaces the old career's abilities
- A career can attach up to two special abilities from the glossary
- Equipment can also grant special abilities
- A hero can have manually added abilities from the glossary that are not attached to another source
- Abilities include type markers such as `mo`, `co`, `pa`, and `sp`
- Some abilities have equipment requirements, usage limits, set bonuses, or glossary cross-references
- Combat runs in rounds with attack speed, damage score, armour mitigation, and passive end-of-round effects
- Active `sp`, `co`, and `mo` abilities appear as a player-managed combat checklist; they are grouped by ability except `channel`, `charm`, `greater-heal`, `heal`, and `regrowth`, which remain source-specific
- Consumable backpack items remain limited to one use per combat round; using a consumable spends one global use
- Special socket-style item bonuses such as runes, glyphs, and dyes are applied immediately and cannot be stored in the backpack

## Core User Flows

1. Create a new hero with default starting attributes and empty equipment slots.
2. Choose and record a path when it becomes available: warrior, rogue, or mage.
3. Record a career and attach up to two career abilities from the glossary.
4. Equip items into valid equipment boxes and prevent multiple items in the same slot.
5. Manage backpack items with a visible five-slot limit.
6. Stash extra equipment or backpack objects in the safe house and later re-equip them.
7. Update maximum health, armour, gold, and attributes on the character sheet; update current health during combat.
8. View all active special abilities from the hero, career, and equipped items in one place.
9. Read ability details, usage limits, and related glossary references.
10. Save progress automatically and resume later.

## MVP Features

### Character sheet

- Hero name
- Path and career at the top of the sheet
- Core attributes: speed, brawn, magic, armour, health, with maximum health adjusted on the character sheet and current health adjusted in combat
- Blank hero shell with `health: 30`, the other attributes at `0`, no items, no gold, and no history
- Quick increment and decrement controls for tracked values
- Separate display for current and bonus-derived values where useful
- Code words tracked as unique hero-level keywords
- Freeform hero notes for story clues and reminders

### Equipment and backpack

- Equipment boxes that map to valid body or gear slots
- One equipped item per box, enforced by the UI and state layer
- Equipment items and backpack items are separate categories and are not transferred between those systems
- A safe-house stash can hold up to four objects from either equipment or backpack categories
- Stashed equipment is inactive and does not grant attributes, socket bonuses, or abilities until re-equipped
- Re-equipping stashed equipment restores it to its original equipment slot and swaps any occupied slot item back into the stash
- Re-equipping stashed backpack items requires an open backpack slot
- Backpack view with five visible spaces
- Quest items, consumables, and gear tracked as individual backpack entries
- Validation that prevents adding more than five backpack items
- Support for equipment bonus attachments such as runes, glyphs, and dyes, with a maximum of three per item

### Special abilities

- Dedicated abilities panel on the sheet
- Manually added hero abilities from the predefined glossary
- Up to two career ability slots for the active career
- Additional ability entries granted by equipment
- Ability source badges such as `hero`, `career`, `item`, and `set`
- Ability metadata for category, once-per-combat limits, requirements, and linked abilities
- Ability detail view for glossary text and combat effect notes

### Progression and resources

- Gold counter
- Path selection and career editing flow
- Event log for attribute changes, item gains or losses, path choice, career changes, and ability unlocks

### Session continuity

- Autosave to localStorage
- Up to five named manual save snapshots
- Manual JSON export plus import by pasted JSON or confirmed JSON-file upload
- Stash contents are part of the hero state and are included in autosave, manual saves, import, and export
- Code words and hero notes are part of the hero state and are included in autosave, manual saves, import, and export

## Later-Build Features

- Search and filter across the full ability glossary
- Character templates per path
- Theming per book world

## Assisted Combat Tracker

Combat tracking is an assisted workspace rather than a fully automated rules engine. The app automates the base round math from [combat.md](/run/media/system/Stuff/Projects/test/docs/combat.md), while leaving ability effects and custom encounter rules under player control.

### Current capabilities

- Start a combat with one opponent
- Track round number, hero health, opponent health, and passive effects
- Roll and record hero and opponent attack speed
- Resolve winner, loser, stand-off, and damage application by the book rules
- Distinguish between `damage score` and `damage dice`
- Show one checklist item for each active `sp`, `co`, and `mo` ability, grouping origins together except for source-specific `channel`, `charm`, `greater-heal`, `heal`, and `regrowth`; show active passive abilities in a non-interactive reference section and keep their full rules in reminders
- Show end-of-round passive effects such as bleed, venom, disease, fire aura, and barbs
- Track temporary combat modifiers to speed, brawn, magic, and armour
- Allow manual health adjustments and temporary attribute modifiers for ability effects and custom enemy rules
- Restore the hero's current health to maximum when combat is ended

### Automation boundary

- The current combat tracker does not try to interpret every ability description as executable logic
- Custom enemy rules should be entered as reminders and enforced manually with health controls and temporary modifiers
- Full automation can be added later through typed rule templates once common encounter patterns are known

## UX Direction

- Visual style: old-paper adventure journal instead of generic admin UI
- Layout: sticky summary header, slot-based equipment board, compact action bar
- Interaction: one-tap stat edits, drag-free slot assignment, visible backpack capacity meter
- Accessibility: strong contrast, keyboard support, and screen-reader labels for all controls

## Recommended App Structure

```text
src/
  app/
    core/
      models/
      services/
      storage/
      rules/
    features/
      character/
      equipment/
      backpack/
      stash/
      abilities/
      history/
      settings/
    shared/
      ui/
      pipes/
      utils/
    app.routes.ts
    app.config.ts
    app.component.ts
```

## Suggested Routes

- `/` redirects to `/character`
- `/character` full hero sheet
- `/equipment` equipment boxes and equipped gear
- `/backpack` five-slot backpack and consumables
- `/stash` safe-house storage for up to four extra objects
- `/abilities` active special abilities and glossary browser
- `/combat` single-opponent combat tracker and round resolution workspace
- `/history` event log
- `/settings` import, export, theme, and ruleset tools

## Domain Model

```ts
export type HeroPath = 'traveller' | 'warrior' | 'rogue' | 'mage';
export type AbilityType = 'mo' | 'co' | 'pa' | 'sp' | 'set' | 'unknown';
export type EquipmentSlotKey =
  | 'cloak'
  | 'head'
  | 'chest'
  | 'gloves'
  | 'main-hand'
  | 'left-hand'
  | 'talisman'
  | 'feet'
  | 'necklace'
  | 'ring-1'
  | 'ring-2';

export interface HeroSheet {
  id: string;
  name: string;
  path: HeroPath;
  career?: HeroCareer;
  attributes: AttributeBlock;
  gold: number;
  codeWords: string[];
  notes: string;
  equipment: EquipmentLoadout;
  backpack: BackpackItem[];
  stash: StashEntry[];
  abilities: AbilityState;
  history: HistoryEntry[];
  updatedAt: string;
}

export interface HeroCareer {
  name: string;
  abilityIds: string[];
}

export interface AttributeBlock {
  speed: number;
  brawn: number;
  magic: number;
  armour: number;
  health: StatValue;
}

export interface StatValue {
  current: number;
  max: number;
}

export interface EquipmentLoadout {
  slots: Record<EquipmentSlotKey, EquippedItem | null>;
}

export interface EquippedItem {
  id: string;
  name: string;
  slot: string;
  bonuses?: Partial<Record<'speed' | 'brawn' | 'magic' | 'armour', number>>;
  grantedAbilityIds: string[];
  socketBonuses?: ItemBonus[];
  setId?: string;
  notes?: string;
}

export interface ItemBonus {
  id: string;
  kind: 'rune' | 'glyph' | 'dye' | 'special';
  attributeBonuses?: Partial<Record<'speed' | 'brawn' | 'magic' | 'armour', number>>;
  grantedAbilityIds?: string[];
}

export interface BackpackItem {
  id: string;
  name: string;
  kind: 'consumable' | 'quest' | 'misc';
  // Uses are tracked only for consumable items.
  charges?: number;
  grantedAbilityIds: string[];
  notes?: string;
}

export interface EquipmentStashEntry {
  id: string;
  itemType: 'equipment';
  item: EquippedItem;
  storedAt: string;
}

export interface BackpackStashEntry {
  id: string;
  itemType: 'backpack';
  item: BackpackItem;
  storedAt: string;
}

export type StashEntry = EquipmentStashEntry | BackpackStashEntry;

export interface AbilityState {
  careerAbilityIds: string[];
  itemAbilityIds: string[];
  activeSetAbilityIds: string[];
  heroAbilityIds: string[];
}

export interface AbilityDefinition {
  id: string;
  name: string;
  type: AbilityType;
  summary?: string;
  rulesText: string;
  requirements?: string[];
  usageLimit?: string;
  linkedAbilityNames?: string[];
}

export interface HistoryEntry {
  id: string;
  type: 'attribute' | 'gold' | 'equipment' | 'backpack' | 'stash' | 'path' | 'career' | 'ability';
  message: string;
  createdAt: string;
}

export interface CombatState {
  status: 'idle' | 'active' | 'hero-victory' | 'opponent-victory';
  round: number;
  opponent: CombatOpponent | null; // A combat supports one opponent at a time.
  heroModifiers: CombatAttributeBlock;
  opponentModifiers: CombatAttributeBlock;
  markedAbilityInstanceIds: string[]; // Player-managed non-passive ability checklist.
  usedBackpackItemId: string | null;
  customRules: string;
  lastRound: CombatRoundResult | null;
  log: CombatLogEntry[];
}
```

## Equipment Slot Notes

The canonical equipment slot labels, in display order, are: cloak, head, chest, gloves, main hand, left hand, talisman, feet, necklace, ring, ring. The two visible ring slots are separate internal slots, `ring-1` and `ring-2`.

## Ability Data Model Notes

The glossary in `docs/abilities.md` implies the app should preserve more than just an ability name.

- Type marker examples: `mo`, `co`, `pa`, `sp`
- Requirement examples: `requires a dagger in the main or left hand`
- Usage limit examples: `once per combat`
- Cross-reference examples: `see Dodge`, `see Webbed`, `see Critical strike`
- Set-trigger examples: `Faith and duty set`, `Cistene's chattels set`, `Missionary's calling set`
- Conditional examples: health thresholds, doubles rolled, team battles, undead-only effects

Because of that, the app should treat ability entries as structured data rather than plain notes.

## Rules-Aware Behaviors

- New heroes initialize with `speed 0`, `brawn 0`, `magic 0`, `armour 0`, `health 30/30`
- Backpack additions are blocked once five items are present
- Equipping an item replaces any existing item in the same box only after explicit confirmation in the UI
- Equipment entries can be equipped or unequipped, but they are not converted into backpack entries
- Backpack entries can be added or removed, but they are not equipped into body or gear slots
- Equipment and backpack entries can be explicitly moved into the safe house without converting categories
- The safe house is limited to four objects and rejects new stash actions when full
- Stashed equipment does not contribute active abilities, attributes, or socket bonuses
- Re-equipping stashed equipment restores its original slot and can swap the currently equipped item into the stash
- Re-equipping stashed backpack items is blocked when the backpack is full
- Active abilities are computed from hero-level abilities, the career, equipped items, carried backpack items, active set bonuses, and item socket bonuses
- Backpack item abilities are active while the item is carried, inactive while stashed, and restored when re-equipped from the safe house
- Editing career replaces the previous career name and attached abilities
- The sheet always shows path and career together at the top
- Code words are stored uniquely with case-insensitive duplicate prevention
- Hero notes preserve multiline text and update the live sheet as the player types
- Ability detail cards surface usage limits and linked glossary references
- Set abilities only activate when all required items in the set are equipped
- Equipment can hold up to three special item bonuses such as runes, glyphs, or dyes

## Angular Architecture

### State

- Keep app state in a signal-based `HeroStoreService`
- Expose computed signals for `activeAbilities`, `backpackSlotsRemaining`, `totalAttributes`, `canEquipItem`, and `activeSetBonuses`
- Expose stash-specific computed state such as remaining safe-house capacity
- Persist through a `StorageService` that syncs after each meaningful change
- Store rules metadata separately so slots, sets, predefined abilities, and future socket bonuses are data-driven
- Keep predefined abilities generated from the glossary; do not seed starter hero equipment, backpack items, gold, or history
- Keep combat state isolated from persisted hero state so future combat enhancements do not reshape the base hero model

### Component strategy

- Use standalone smart route components for each screen
- Use small presentational components for attribute cards, equipment boxes, backpack slots, and ability entries
- Favor Angular control flow syntax and signal inputs instead of older patterns

### Forms

- Use reactive forms for hero creation and settings
- Use direct signal-backed actions for quick stat changes, gear swaps, and career changes

## Initial Screen Breakdown

### Character screen

- Full attribute grid
- Path and career panel with a modal career editor
- Active special abilities summary
- Code words card with add and remove actions
- Notes card with a freeform multiline textarea

### Equipment screen

- Visual equipment boxes
- Slot-by-slot equipped item view
- Equip and unequip actions for equipment-category items
- Stash action for moving equipped items into the safe house
- Attribute bonuses granted by gear
- Set completion indicators
- Socket bonus summary per item

### Backpack screen

- Five fixed backpack spaces
- Add, remove, and inspect item actions
- Stash action for moving a backpack item into the safe house
- Backpack-only item management with no equip-to-slot flow
- Optional ability attachment for backpack items, using the same generated ability glossary as equipment
- Overflow prevention messaging
- Uses tracked only for consumable items

### Stash screen

- Four fixed safe-house object spaces
- Stored item details for equipment and backpack entries
- Delete action for permanently removing a stashed object
- Re-equip action for restoring a stashed item to equipment or backpack
- Disabled re-equip messaging when a backpack item cannot be restored because the backpack is full

### Abilities screen

- Manually added hero abilities with add/remove controls
- Current career abilities at the top
- Item-granted abilities below
- Active set abilities in a separate section
- Searchable glossary list with detail panels
- Visual indicators for once-per-combat usage

## Development Phases

### Phase 1

- Scaffold Angular 21 app
- Build layout shell and routes
- Implement rules-aware hero store
- Add character, equipment, and backpack screens
- Add autosave and basic history tracking

### Phase 2

- Add abilities screen and career management flow
- Parse the glossary from `docs/abilities.md` into structured predefined ability data
- Add import and export
- Refine responsive mobile layout
- Move slot, set, and ability definitions into structured data files

### Phase 3

- Add support for item socket bonuses such as runes, glyphs, and dyes
- Add glossary search and filtering by ability type
- Add up to five named manual saves that can replace the current autosaved state
- Add safe-house stash support for up to four equipment or backpack objects

### Phase 4

- Implemented the assisted combat tracker using the rules in `docs/combat.md`
- Supports round-by-round attack speed and base damage resolution
- Tracks temporary effects, a manual ability checklist with source-specific rows for `channel`, `charm`, `greater-heal`, `heal`, and `regrowth`, passive reminders, and custom-rule adjustments

## Recommended First Build

If starting today, the best first milestone is:

1. One hero only
2. Fixed starting rules for the five attributes
3. Path and career tracking
4. Equipment boxes plus a strict five-slot backpack
5. Active special abilities from career, items, and completed sets
6. Local autosave and JSON import or export

That keeps the first version tightly aligned with the book rules while still being realistic to build quickly.
