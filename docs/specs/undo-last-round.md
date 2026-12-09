# Undo last combat round

## Purpose

Let the player reverse the most recent combat round when the dice were entered wrongly, without
ending and restarting the combat.

## Behavior

- The combat page shows an "Undo last round" button under the "Resolve base round" button whenever a combat exists (status `active`,
  `hero-victory` or `opponent-victory`).
- The button is enabled only when at least one round has been rolled and not yet undone.
- Undo restores these values to what they were before the undone round was rolled:
  - hero current health
  - opponent current health
  - round number
  - combat status
  - last-round result
  - combat log (the undone round's entry is removed)
- Undo is multi-level: each press reverses one more round, back to the state before round 1.
- Temporary modifiers, marked abilities and custom rules keep the values they have at the moment
  of the undo. They are not rolled back.
- Undoing a round that ended the combat reopens it: status returns to `active` and the next round
  can be rolled.
- After the combat is ended (status `idle`), there is nothing to undo and the history is cleared.
- Rolling a new round after an undo works normally. Round numbers are never duplicated.
- Undoing a round that damaged the hero restores hero health through the normal health
  adjustment, so the hero's history shows a "Health recovered" entry. Earlier history
  entries are not removed.

## Out of scope

- Restoring a backpack item that was consumed during the undone round. The item stays used.
- Undoing manual health adjustments, modifier changes or ability marks.
- Keeping undo history across page reloads.

## Acceptance criteria

Each item is one test. Tests 1-9 are service-level unit tests in
`src/app/core/services/combat-tracker.service.spec.ts` and use explicit dice values so they are
deterministic. Test 10 is an end-to-end test in `src/e2e/combat-tracker.test.ts`.

1. **Hero takes damage.** Given a combat where round 1 was rolled and the hero lost health, when the
   round is undone, then hero health, round number, log and last-round result equal their values
   from before the roll.
2. **Opponent takes damage.** Given round 1 where the opponent lost health, when undone, then
   opponent health, round number, log and last-round result are restored.
3. **Stand-off.** Given a round that ended in a stand-off, when undone, then the round number
   returns to its previous value and the log entry is removed.
4. **Victory reopens combat.** Given a round that reduced the opponent to 0 health (status
   `hero-victory`), when undone, then status is `active`, opponent health is restored, and
   `canRollRound` is true.
5. **Defeat reopens combat.** Given a round that reduced the hero to 0 health (status
   `opponent-victory`), when undone, then status is `active`, hero health is restored, and
   `canRollRound` is true.
6. **Multiple levels.** Given three rolled rounds, when undone twice, then the state equals the
   state right after round 1. A third undo returns to the state before round 1.
7. **Nothing to undo.** Given a combat with no rolled rounds, undo returns `false` and changes
   nothing. The same applies after the combat is ended.
8. **Modifiers are kept.** Given a speed modifier of +2 set after a round was rolled, when that
   round is undone, then the modifier is still +2.
9. **Roll after undo.** Given an undone round, when a new round is rolled, then it uses the restored
   round number and the log contains no duplicate round entries.
10. **End to end.** Given the combat page with a started combat, when the user rolls a round with
    chosen dice and clicks "Undo last round", then the displayed health and round number return to
    their previous values and the button is disabled.
11. History entry. Given a round that damaged the hero, when undone, then the hero's
    history has a new "Health recovered by N." entry and the original "Health lost by N."
    entry is still present.

## Notes for implementation

These are hints, not requirements.

- The service method is `undoLastRound(): boolean`, following the existing pattern of returning
  `false` when the action is not allowed.
- Keep a stack of snapshots taken before each round is committed. A snapshot needs the combat
  state plus the hero's current health, because round damage changes the hero store.
- The constructor effect in `CombatTrackerService` sets `opponent-victory` whenever hero health is
  0 or below while the status is `active`. Restore hero health and combat state in an order that
  does not trigger it wrongly.
- Expose a computed signal such as `canUndoRound` for the button.

## Definition of done

- All acceptance tests pass, and they were written before the implementation.
- `lint`, `format:check`, `test`, `test:coverage` and `test:e2e` pass.
- Unit test coverage remains above 90%.
- The test files were not changed during implementation.