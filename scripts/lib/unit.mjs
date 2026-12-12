/**
 * Which unit a content script works on. Unit 3 keeps its folder (content/u3); the pilot units
 * live in content/g<grade>u<unit>. Set UNIT to choose one; without it, scripts work on 6.3 as
 * they always have.
 *
 *   UNIT=6.5 node scripts/u3-extract.mjs 1 2
 */
import path from 'node:path';

export const UNIT = process.env.UNIT || '6.3';
if (!/^[67]\.\d$/.test(UNIT)) throw new Error(`UNIT must look like 6.5, not "${UNIT}"`);
export const unitFolder = (code) => (code === '6.3' ? 'u3' : `g${code[0]}u${code[2]}`);
export const UNIT_DIR = path.resolve(import.meta.dirname, '..', '..', 'content', unitFolder(UNIT));
