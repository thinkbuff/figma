import { afterEach, describe, expect, it, vi } from 'vite-plus/test';

import { loadFontsAsync } from '~/node/load-fonts-async';

const MIXED = Symbol('mixed');

function stubFigma(loadFontAsync = vi.fn<(font: FontName) => Promise<void>>(async () => {})) {
  vi.stubGlobal('figma', { mixed: MIXED, loadFontAsync });

  return { loadFontAsync };
}

function makeTextNode(overrides: Partial<TextNode> = {}): TextNode {
  return {
    type: 'TEXT',
    characters: 'hello',
    fontName: { family: 'Roboto', style: 'Regular' },
    hasMissingFont: false,
    getRangeAllFontNames: () => [{ family: 'Roboto', style: 'Regular' }],
    ...overrides,
  } as unknown as TextNode;
}

afterEach(() => {
  vi.unstubAllGlobals();
});

describe('loadFontsAsync', () => {
  it('deduplicates fonts across ranges', async () => {
    const { loadFontAsync } = stubFigma();
    const node = makeTextNode({
      getRangeAllFontNames: () => [
        { family: 'Inter', style: 'Regular' },
        { family: 'Inter', style: 'Regular' },
        { family: 'Inter', style: 'Bold' },
      ],
    });

    await loadFontsAsync(node);

    expect(loadFontAsync).toHaveBeenCalledTimes(2);
    expect(loadFontAsync).toHaveBeenCalledWith({ family: 'Inter', style: 'Regular' });
    expect(loadFontAsync).toHaveBeenCalledWith({ family: 'Inter', style: 'Bold' });
  });

  it('loads node.fontName for empty text nodes', async () => {
    const { loadFontAsync } = stubFigma();
    const node = makeTextNode({
      characters: '',
      fontName: { family: 'Inter', style: 'Medium' },
    });

    await loadFontsAsync(node);

    expect(loadFontAsync).toHaveBeenCalledOnce();
    expect(loadFontAsync).toHaveBeenCalledWith({ family: 'Inter', style: 'Medium' });
  });

  it('rethrows load errors when hasMissingFont is false', async () => {
    stubFigma(
      vi.fn(async () => {
        throw new Error('network failed');
      }),
    );
    const node = makeTextNode({ hasMissingFont: false });

    await expect(loadFontsAsync(node)).rejects.toThrow('network failed');
  });

  it('falls back to Inter when hasMissingFont is true and invokes onFallback', async () => {
    const loadFont = vi.fn<(font: FontName) => Promise<void>>(async (font) => {
      if (font.family !== 'Inter') {
        throw new Error('missing font');
      }
    });
    stubFigma();
    const onFallback = vi.fn();
    const node = makeTextNode({
      fontName: { family: 'MissingSans', style: 'Bold' },
      hasMissingFont: true,
      getRangeAllFontNames: () => [{ family: 'MissingSans', style: 'Bold' }],
    });

    await loadFontsAsync(node, { loadFont, onFallback });

    expect(node.fontName).toEqual({ family: 'Inter', style: 'Bold' });
    expect(onFallback).toHaveBeenCalledWith({
      originalFonts: [{ family: 'MissingSans', style: 'Bold' }],
      fallbackFont: { family: 'Inter', style: 'Bold' },
    });
  });

  it('supports custom fontStyles via options and legacy array argument', async () => {
    const { loadFontAsync } = stubFigma();
    const node = makeTextNode({
      fontName: { family: 'MissingSans', style: 'DisplayBook' },
      hasMissingFont: true,
      getRangeAllFontNames: () => [{ family: 'MissingSans', style: 'DisplayBook' }],
    });

    await loadFontsAsync(node, { fontStyles: ['DisplayBook'] });

    expect(loadFontAsync).toHaveBeenCalledWith({ family: 'Inter', style: 'DisplayBook' });
    expect(node.fontName).toEqual({ family: 'Inter', style: 'DisplayBook' });

    const legacyNode = makeTextNode({
      fontName: { family: 'MissingSans', style: 'DisplayBook' },
      hasMissingFont: true,
      getRangeAllFontNames: () => [{ family: 'MissingSans', style: 'DisplayBook' }],
    });

    await loadFontsAsync(legacyNode, ['DisplayBook']);

    expect(legacyNode.fontName).toEqual({ family: 'Inter', style: 'DisplayBook' });
  });
});
