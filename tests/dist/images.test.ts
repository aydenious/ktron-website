import sharp from 'sharp';
import { describe, expect, it } from 'vitest';
import { PHOTO_IDS } from '../../src/assets/photos';
import { srcsetTooWide } from '../helpers/images';
import { ALL_PAGES } from '../helpers/pages';
import { page } from './dist';

describe.each(ALL_PAGES)('$path image widths', ({ path, s, id }) => {
  it('no srcset asks for more pixels than its photo has', async () => {
    const real = Object.fromEntries(await Promise.all(PHOTO_IDS.map(async (p) => [s[`photo.${p}.alt`], (await sharp(`src/assets/photos/${p}.jpg`).metadata()).width!])));
    const { checked, tooWide } = srcsetTooWide(page(path).querySelector('main')!, real);
    expect(checked).toBeGreaterThan(id ? 2 : 20); // a service page holds one photo
    expect(tooWide).toEqual([]);
  });
});
