# AGENTS

## Default Instructions

- Prefer Angular's built-in control flow syntax in templates.
- Use `@if`, `@for`, and `@switch` instead of `*ngIf`, `*ngFor`, and `*ngSwitch` when working on Angular templates in this repo.
- When using `@for`, include a meaningful `track` expression whenever possible.
- If an Angular component file grows beyond 100 lines, split it into separate TypeScript, template, and stylesheet files.

## Testing Requirements

- Run the unit test script before creating a commit.
- Every new feature or bugfix must include or update unit test coverage.
- Unit test coverage must remain above 90%.
