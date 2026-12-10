import { mkdir, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import { generateFoundationCSS, generateThemeVariablesCSS, type ThemeVariablesType } from './colors';
import { THEME_PREFLIGHT_CSS } from './preflight';
import { generateThemeUtilitiesCSS } from './utilities';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const cssDirectory = path.resolve(__dirname, '../css');

async function writeCSSFile(fileName: string, contents: string) {
  await mkdir(cssDirectory, { recursive: true });
  await writeFile(path.join(cssDirectory, fileName), `${contents}\n`);
}

function themeEntry(type: ThemeVariablesType) {
  return `@import './foundation.css';\n\n${generateThemeVariablesCSS(type, false, { includeFoundation: false })}`;
}

async function main() {
  await Promise.all([
    writeCSSFile('foundation.css', generateFoundationCSS()),
    writeCSSFile('utilities.css', generateThemeUtilitiesCSS()),
    writeCSSFile('figma-theme.css', themeEntry('figma')),
    writeCSSFile('figjam-theme.css', themeEntry('figjam')),
    writeCSSFile('devmode-theme.css', themeEntry('devmode')),
    writeCSSFile('slides-theme.css', themeEntry('slides')),
    writeCSSFile('preflight.css', THEME_PREFLIGHT_CSS),
    writeCSSFile(
      'figma-base.css',
      `@import './figma-theme.css';\n@import './utilities.css';\n@custom-variant dark (&:where(.figma-dark, .figma-dark *));`,
    ),
    // Standalone entries duplicate their editor's light block under :root.
    writeCSSFile('figma.css', `@import './preflight.css' layer(base);\n@import './figma-base.css';`),
    writeCSSFile('figjam.css', editorEntry('figjam')),
    writeCSSFile('devmode.css', editorEntry('devmode')),
    writeCSSFile('slides.css', editorEntry('slides')),
    writeCSSFile(
      'base.css',
      `@import './foundation.css';\n@import './figma-theme.css';\n@import './figjam-theme.css';\n@import './devmode-theme.css';\n@import './slides-theme.css';\n@import './utilities.css';\n@custom-variant dark (&:where(.figma-dark, .figma-dark *));`,
    ),
    writeCSSFile('index.css', `@import './preflight.css' layer(base);\n@import './base.css';`),
  ]);
}

// Standalone entries embed a :root variant of their editor's light block so an
// unthemed plugin gets that editor's light mode. Imports come first (CSS rule).
function editorEntry(type: 'figjam' | 'devmode' | 'slides') {
  return `@import './preflight.css' layer(base);\n@import './foundation.css';\n@import './utilities.css';\n@custom-variant dark (&:where(.figma-dark, .figma-dark *));\n\n${generateThemeVariablesCSS(type, true, { includeFoundation: false })}`;
}

await main();
