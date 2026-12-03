import { readFileSync } from 'fs';
import { join } from 'path';

/** Rutas de los SCSS que intervienen en el tema de inversiones (relativas a la raíz del proyecto) */
const SHELL_SCSS = join(process.cwd(), 'src/app/features/investments/investments-shell.component.scss');
const LIST_SCSS = join(process.cwd(), 'src/app/features/investments/investment-list/investment-list.component.scss');
const DETAIL_SCSS = join(process.cwd(), 'src/app/features/investments/investment-detail/investment-detail.component.scss');

/** Extrae los pares `--nombre: valor;` de un bloque de SCSS */
function parseTokens(block: string): Record<string, string> {
  const tokens: Record<string, string> = {};
  for (const match of block.matchAll(/--([\w-]+):\s*([^;]+);/g)) {
    tokens[match[1]] = match[2].trim().toLowerCase();
  }
  return tokens;
}

/** Bloque del tema claro: desde la declaración del shell hasta `&.dark` */
function lightTokens(scss: string): Record<string, string> {
  const start = scss.indexOf('.investments-shell {');
  const dark = scss.indexOf('&.dark {');
  return parseTokens(scss.slice(start, dark));
}

/** Bloque del tema oscuro: desde `&.dark {` hasta el final del shell */
function darkTokens(scss: string): Record<string, string> {
  const start = scss.indexOf('&.dark {');
  return parseTokens(scss.slice(start));
}

/** Luminancia relativa WCAG de un color hexadecimal de 6 dígitos */
function luminance(hex: string): number {
  const channels = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255);
  const [r, g, b] = channels.map((v) => (v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4)));
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

/** Relación de contraste WCAG entre dos colores hexadecimales de 6 dígitos */
function contrast(a: string, b: string): number {
  const [hi, lo] = [luminance(a), luminance(b)].sort((x, y) => y - x);
  return (hi + 0.05) / (lo + 0.05);
}

const shell = readFileSync(SHELL_SCSS, 'utf-8');
const light = lightTokens(shell);
const dark = darkTokens(shell);

describe('Tema claro de inversiones — contraste de tokens (RF-01, RF-06)', () => {
  it('should keep the strong border at 3 to 1 or more against the page background in light theme', () => {
    expect(light['border-strong'], 'falta el token --border-strong en el tema claro').toBeDefined();

    const ratio = contrast(light['border-strong'], light['bg-main']);

    expect(ratio).toBeGreaterThanOrEqual(3);
  });

  it('should keep informative text at 4.5 to 1 or more on card and page in light theme', () => {
    for (const token of ['text-secondary', 'text-muted']) {
      for (const surface of ['bg-card', 'bg-main']) {
        const ratio = contrast(light[token], light[surface]);

        expect(ratio, `${token} sobre ${surface}`).toBeGreaterThanOrEqual(4.5);
      }
    }
  });
});

describe('Tema oscuro de inversiones — sin cambios (RF-04)', () => {
  it('should keep the dark theme tokens unchanged', () => {
    expect(dark['bg-main']).toBe('#0d1b2a');
    expect(dark['border']).toBe('rgba(255, 255, 255, 0.08)');
    expect(dark['text-secondary']).toBe('#94a3b8');
    expect(dark['text-muted']).toBe('#64748b');
    expect(dark['border-strong'], 'el token --border-strong debe existir en oscuro con el valor de --border').toBe(
      dark['border'],
    );
  });
});

describe('Estilos de foco en pantallas de inversiones (CA-05)', () => {
  it('should define a focus-visible style for interactive cards and chips', () => {
    const list = readFileSync(LIST_SCSS, 'utf-8');

    expect(list).toContain(':focus-visible');
  });

  it('should define a focus-visible style for panels and controls in the detail screen', () => {
    const detail = readFileSync(DETAIL_SCSS, 'utf-8');

    expect(detail).toContain(':focus-visible');
  });
});
