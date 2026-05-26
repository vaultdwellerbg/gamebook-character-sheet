# AGENTS

## General Instructions

When making changes, always validate by running the scripts:
- `lint` 
- `format:check`
- `test`
- `test:coverage`
- `test:e2e`

## Angular Instructions

- Prefer Angular's built-in control flow syntax in templates.
- Use `@if`, `@for`, and `@switch` instead of `*ngIf`, `*ngFor`, and `*ngSwitch` when working on Angular templates in this repo.
- When using `@for`, include a meaningful `track` expression whenever possible.
- If an Angular component file grows beyond 100 lines, split it into separate TypeScript, template, and stylesheet files.
