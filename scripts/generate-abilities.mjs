import { readFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, resolve } from 'node:path';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

const sourcePath = resolve(__dirname, '../docs/abilities.md');
const outputPath = resolve(__dirname, '../src/app/core/data/generated/abilities.generated.ts');
const ABILITY_TYPE_PATTERN = String.raw`(?:mo|co|pa|sp|co(?: \+ (?:mo|pa|sp))+|-)`;

const source = readFileSync(sourcePath, 'utf8');
const entries = parseEntries(source);
const output = renderFile(entries);
writeFileSync(outputPath, output, 'utf8');

console.log(`Generated ${entries.length} abilities at ${outputPath}`);

function parseEntries(markdown) {
  const lines = markdown
    .replace(/\r\n/g, '\n')
    .split('\n')
    .map((line) => line.replace(/\u00a0/g, ' ').trimEnd());

  const entries = [];
  let current = [];

  for (const rawLine of lines) {
    const line = rawLine.trim();

    if (!line || line === '# Abilities') {
      continue;
    }

    if (isEntryStart(line)) {
      if (current.length > 0) {
        entries.push(parseEntry(current.join(' ')));
      }
      current = [line];
      continue;
    }

    if (current.length > 0) {
      current.push(line);
    }
  }

  if (current.length > 0) {
    entries.push(parseEntry(current.join(' ')));
  }

  return entries.sort((left, right) => left.name.localeCompare(right.name));
}

function isEntryStart(line) {
  return new RegExp(String.raw`^-?\s*[A-Z][A-Za-z'’!\-\s]+\(${ABILITY_TYPE_PATTERN}\):`).test(line);
}

function parseEntry(rawEntry) {
  const compact = rawEntry
    .replace(/^[-•]\s*/, '')
    .replace(/\s+/g, ' ')
    .trim();
  const match = compact.match(
    new RegExp(String.raw`^(?<name>.+?)\s*\((?<type>${ABILITY_TYPE_PATTERN})\):\s*(?<text>.+)$`)
  );

  if (!match?.groups) {
    throw new Error(`Unable to parse entry: ${rawEntry}`);
  }

  const name = match.groups.name.trim();
  const rawType = match.groups.type.trim();
  const rulesText = match.groups.text.trim();
  const requirements = extractRequirements(rulesText);
  const usageLimit = extractUsageLimit(rulesText);
  const linkedAbilityNames = extractLinkedAbilities(rulesText);
  const summary = createSummary(rulesText);

  return {
    id: slugify(name),
    name,
    type: normaliseType(rawType),
    summary,
    rulesText,
    requirements,
    usageLimit,
    linkedAbilityNames
  };
}

function normaliseType(rawType) {
  if (rawType === '-') {
    return 'set';
  }

  if (rawType.startsWith('co +')) {
    return 'co';
  }

  return rawType.includes(' + ') ? 'unknown' : rawType;
}

function extractRequirements(text) {
  const matches = [...text.matchAll(/\((?:requires?|requirement)(?::)?\s*([^()]+?)\)/gi)];
  if (matches.length === 0) {
    return undefined;
  }

  return matches.map((match) => sentenceCase(match[1].trim()));
}

function extractUsageLimit(text) {
  const match =
    text.match(
      /((?:This ability|You|Each charm|Blind|Blink|Cleave|Charge|[A-Z][^.]+?)\s+can only be used once per combat\.?)/i
    ) ??
    text.match(/((?:[A-Z][^.]+?)\s+may only use [^.]+ once per combat\.?)/i) ??
    text.match(/((?:[A-Z][^.]+?)\s+once per combat\.?)/i);

  return match ? tidySentence(match[1]) : undefined;
}

function extractLinkedAbilities(text) {
  const matches = [...text.matchAll(/\(see\s+([^)]+?)\)/gi)];
  if (matches.length === 0) {
    return undefined;
  }

  return [...new Set(matches.map((match) => titleCase(match[1].replace(/[.]$/, '').trim())))];
}

function createSummary(text) {
  const withoutLeadingRequirement = text.replace(
    /^\((?:requires?|requirement)(?::)?\s*[^()]+\)\s*/i,
    ''
  );
  const firstSentence =
    withoutLeadingRequirement.match(/^(.+?[.!?])(\s|$)/)?.[1] ?? withoutLeadingRequirement;
  return tidySentence(firstSentence).slice(0, 220);
}

function tidySentence(value) {
  return value.replace(/\s+/g, ' ').trim();
}

function sentenceCase(value) {
  const trimmed = tidySentence(value);
  return trimmed.charAt(0).toUpperCase() + trimmed.slice(1);
}

function titleCase(value) {
  return value
    .split(/\s+/)
    .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
    .join(' ');
}

function slugify(value) {
  return value
    .toLowerCase()
    .replace(/[’']/g, '')
    .replace(/!/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

function renderFile(entries) {
  const items = entries.map((entry) => renderEntry(entry)).join(',\n');
  return `import { AbilityDefinition } from '../../models/hero.models';\n\nexport const GENERATED_ABILITIES: AbilityDefinition[] = [\n${items}\n];\n`;
}

function renderEntry(entry) {
  const lines = [
    '  {',
    `    id: ${quote(entry.id)},`,
    `    name: ${quote(entry.name)},`,
    `    type: ${quote(entry.type)},`,
    `    summary: ${quote(entry.summary)},`,
    `    rulesText: ${quote(entry.rulesText)},`
  ];

  if (entry.requirements) {
    lines.push(`    requirements: ${renderArray(entry.requirements)},`);
  }

  if (entry.usageLimit) {
    lines.push(`    usageLimit: ${quote(entry.usageLimit)},`);
  }

  if (entry.linkedAbilityNames) {
    lines.push(`    linkedAbilityNames: ${renderArray(entry.linkedAbilityNames)},`);
  }

  lines.push('  }');
  return lines.join('\n');
}

function renderArray(values) {
  return `[${values.map((value) => quote(value)).join(', ')}]`;
}

function quote(value) {
  return JSON.stringify(value);
}
