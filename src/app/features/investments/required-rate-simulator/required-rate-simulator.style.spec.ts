import { readFileSync } from 'fs';
import { join } from 'path';

/** SCSS del componente, relativo a la raíz del proyecto */
const STYLES = join(
  process.cwd(),
  'src/app/features/investments/required-rate-simulator/required-rate-simulator.component.scss',
);

/** Líneas de código del SCSS (sin comentarios de una línea) */
function codeLines(scss: string): string[] {
  return scss.split(/\r?\n/).filter((line) => !line.trim().startsWith('//'));
}

describe('Estilos de la simulación de tasa — tokens y foco (RF-11, RF-12)', () => {
  const scss = readFileSync(STYLES, 'utf-8');

  it('should not declare hard-coded colors in the component styles', () => {
    const offenders = codeLines(scss).filter((line) => /#[0-9a-fA-F]{3,6}\b|rgba?\(/.test(line));

    expect(offenders, 'colores fijos fuera del tema').toEqual([]);
  });

  it('should define focus-visible styles for fields and buttons', () => {
    expect(scss).toContain(':focus-visible');
  });
});
