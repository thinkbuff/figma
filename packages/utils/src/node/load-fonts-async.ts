export const DEFAULT_FONT_STYLES = [
  'Thin',
  'Extra Light',
  'Light',
  'Regular',
  'Medium',
  'Semi Bold',
  'Bold',
  'Extra Bold',
  'Black',
  'Thin Italic',
  'Extra Light Italic',
  'Light Italic',
  'Regular Italic',
  'Medium Italic',
  'Semi Bold Italic',
  'Bold Italic',
  'Extra Bold Italic',
  'Black Italic',
];

export type FontFallbackInfo = {
  /**
   * Original font(s) that could not be loaded before falling back.
   */
  originalFonts: FontName[];
  /**
   * Fallback font that was loaded and applied to the text node.
   */
  fallbackFont: FontName;
};

export type LoadFontsAsyncOptions = {
  /**
   * Additional font style names allowed when mapping a missing font style to Inter.
   */
  fontStyles?: string[];
  /**
   * Custom font loader (e.g. operation-scoped font cache). Defaults to `figma.loadFontAsync`.
   */
  loadFont?: (font: FontName) => Promise<void>;
  /**
   * Invoked after a missing font is replaced with the Inter fallback.
   */
  onFallback?: (info: FontFallbackInfo) => void;
};

/**
 * Loads all fonts used by a TextNode (deduplicated), falling back to Inter when the node has a
 * missing font and rethrowing non-missing-font load errors.
 *
 * @param node - The TextNode to load fonts for.
 * @param options - Optional loader, extra fallback styles, and fallback callback.
 *
 * @returns A promise that resolves when the required fonts are loaded.
 */
export async function loadFontsAsync(node: TextNode, options?: LoadFontsAsyncOptions): Promise<void>;
/**
 * @deprecated Pass `{ fontStyles }` in the options object instead of a bare array.
 */
export async function loadFontsAsync(node: TextNode, fontStyles: string[]): Promise<void>;
export async function loadFontsAsync(
  node: TextNode,
  optionsOrFontStyles: LoadFontsAsyncOptions | string[] = {},
): Promise<void> {
  const options: LoadFontsAsyncOptions = Array.isArray(optionsOrFontStyles)
    ? { fontStyles: optionsOrFontStyles }
    : optionsOrFontStyles;
  const { fontStyles = [], loadFont = (font) => figma.loadFontAsync(font), onFallback } = options;

  const fontsToLoad: FontName[] = [];

  if (node.characters.length > 0) {
    fontsToLoad.push(...node.getRangeAllFontNames(0, node.characters.length));
  } else if (node.fontName !== figma.mixed) {
    fontsToLoad.push(node.fontName);
  }

  const uniqueFonts = new Map<string, FontName>();
  for (const font of fontsToLoad) {
    const key = `${font.family}\0${font.style}`;
    if (!uniqueFonts.has(key)) {
      uniqueFonts.set(key, font);
    }
  }

  const uniqueFontList = [...uniqueFonts.values()];
  const results = await Promise.allSettled(uniqueFontList.map((font) => loadFont(font)));

  if (node.hasMissingFont) {
    const style = node.fontName === figma.mixed ? 'Regular' : node.fontName.style;
    const fallbackFont: FontName = {
      family: 'Inter',
      style: DEFAULT_FONT_STYLES.includes(style) || fontStyles.includes(style) ? style : 'Regular',
    };

    const rejectedFonts = uniqueFontList.filter((_, index) => results[index]?.status === 'rejected');
    const originalFonts =
      rejectedFonts.length > 0
        ? rejectedFonts
        : uniqueFontList.length > 0
          ? uniqueFontList
          : node.fontName !== figma.mixed
            ? [node.fontName]
            : [];

    await loadFont(fallbackFont);
    node.fontName = fallbackFont;
    onFallback?.({ originalFonts, fallbackFont });

    return;
  }

  const rejected = results.find((result): result is PromiseRejectedResult => result.status === 'rejected');
  if (rejected) {
    throw rejected.reason;
  }
}
