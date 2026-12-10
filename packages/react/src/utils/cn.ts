import { clsx, type ClassValue } from 'clsx';
import { extendTailwindMerge } from 'tailwind-merge';

const FIGMA_SPACING = [
  'figma-0',
  'figma-0.5',
  'figma-1',
  'figma-1.5',
  'figma-2',
  'figma-2.5',
  'figma-3',
  'figma-4',
  'figma-5',
  'figma-6',
];

const twMerge = extendTailwindMerge<'icon-color' | 'scrollbar'>({
  extend: {
    theme: {
      text: [
        'figma-body-small',
        'figma-body-small-strong',
        'figma-body-medium',
        'figma-body-medium-strong',
        'figma-body-large',
        'figma-body-large-strong',
        'figma-heading-small',
        'figma-heading-medium',
        'figma-heading-large',
        'figma-heading-display',
      ],
      font: ['figma', 'figma-code', 'figma-display'],
      radius: ['figma-none', 'figma-sm', 'figma-md', 'figma-lg', 'figma-full'],
      shadow: [
        'figma-elevation-100',
        'figma-elevation-200',
        'figma-elevation-300',
        'figma-elevation-400',
        'figma-elevation-500',
        'figma-tooltip',
        'figma-menu',
        'figma-modal',
        'figma-slider',
        'figma-hud',
        'figma-focus-inset',
      ],
      spacing: FIGMA_SPACING,
    },
    classGroups: {
      'font-weight': [{ font: ['figma-default', 'figma-medium', 'figma-strong', 'figma-heavy'] }],
      'border-w': [{ border: ['figma-1', 'figma-4'] }],
      opacity: [{ opacity: ['figma-50', 'figma-disabled'] }],
      duration: [{ duration: ['figma-100', 'figma-200', 'figma-300'] }],
      z: [{ z: ['figma-1', 'figma-2', 'figma-dropdown', 'figma-modal', 'figma-tooltip'] }],
      'icon-color': [{ icon: [(classPart: string) => classPart.startsWith('figma')] }],
      scrollbar: ['scrollbar-figma', 'scrollbar-figma-none'],
    },
  },
});

/**
 * Merge classes
 *
 * @param inputs
 *
 * @returns
 */
export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}
