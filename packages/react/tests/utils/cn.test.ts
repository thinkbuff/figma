import { describe, expect, it } from 'vite-plus/test';

import { cn } from '~/utils/cn';

describe('cn', () => {
  it('joins class names', () => {
    expect(cn('foo', 'bar')).toBe('foo bar');
  });

  it('ignores falsy values', () => {
    expect(cn('foo', false, null, undefined, '', 'bar')).toBe('foo bar');
  });

  it('supports conditional classes', () => {
    expect(cn('foo', { bar: true, baz: false })).toBe('foo bar');
  });

  it('merges conflicting tailwind classes, keeping the last', () => {
    expect(cn('p-2', 'p-4')).toBe('p-4');
    expect(cn('px-2 py-1', 'px-4')).toBe('py-1 px-4');
    expect(cn('text-red-500', 'text-blue-500')).toBe('text-blue-500');
  });

  it('keeps non-conflicting classes', () => {
    expect(cn('h-8', 'w-8', 'flex')).toBe('h-8 w-8 flex');
  });

  it('keeps figma text size and figma text color as separate groups', () => {
    expect(cn('text-figma-body-medium', 'text-figma-danger')).toBe('text-figma-body-medium text-figma-danger');
    expect(cn('text-figma', 'text-figma-body-large')).toBe('text-figma text-figma-body-large');
  });

  it('merges conflicting figma color classes, keeping the last', () => {
    expect(cn('text-figma-danger', 'text-figma-success')).toBe('text-figma-success');
    expect(cn('bg-figma-brand', 'bg-figma-danger')).toBe('bg-figma-danger');
  });

  it('merges conflicting figma text sizes, keeping the last', () => {
    expect(cn('text-figma-body-medium', 'text-figma-body-large')).toBe('text-figma-body-large');
  });

  it('merges figma font families and weights by group', () => {
    expect(cn('font-figma', 'font-figma-code')).toBe('font-figma-code');
    expect(cn('font-figma', 'font-figma-display')).toBe('font-figma-display');
    expect(cn('font-figma-default', 'font-figma-strong')).toBe('font-figma-strong');
  });

  it('merges figma radius, shadow, spacing, border-width, opacity, duration, z-index, and scrollbar utilities', () => {
    expect(cn('rounded-figma-md', 'rounded-[2px]')).toBe('rounded-[2px]');
    expect(cn('rounded-figma-md', 'rounded-figma-sm')).toBe('rounded-figma-sm');
    expect(cn('rounded-figma-md', 'rounded-sm')).toBe('rounded-sm');
    expect(cn('shadow-figma-menu', 'shadow-none')).toBe('shadow-none');
    expect(cn('shadow-figma-menu', 'shadow-figma-tooltip')).toBe('shadow-figma-tooltip');
    expect(cn('p-figma-2', 'p-4')).toBe('p-4');
    expect(cn('gap-figma-1', 'gap-2')).toBe('gap-2');
    expect(cn('border-figma-1', 'border-2')).toBe('border-2');
    expect(cn('opacity-figma-disabled', 'opacity-100')).toBe('opacity-100');
    expect(cn('duration-figma-200', 'duration-100')).toBe('duration-100');
    expect(cn('z-figma-modal', 'z-10')).toBe('z-10');
    expect(cn('scrollbar-figma', 'scrollbar-figma-none')).toBe('scrollbar-figma-none');
  });
});

describe('cn UI3 typography', () => {
  it('treats text-figma-body-* and text-figma-heading-* as font sizes', () => {
    expect(cn('text-figma-body-medium', 'text-figma-heading-medium')).toBe('text-figma-heading-medium');
    expect(cn('text-figma-body-small', 'text-figma-body-large')).toBe('text-figma-body-large');
    expect(cn('text-figma-heading-small', 'text-figma-danger')).toBe('text-figma-heading-small text-figma-danger');
  });
});
