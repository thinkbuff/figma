import { describe, expect, it } from 'vite-plus/test';

import { cloneDeep } from '~/node/clone-deep';

describe('cloneDeep', () => {
  it('returns primitives as-is', () => {
    expect(cloneDeep(42)).toBe(42);
    expect(cloneDeep('text')).toBe('text');
    expect(cloneDeep(true)).toBe(true);
    expect(cloneDeep(null)).toBe(null);
    expect(cloneDeep(void 0)).toBe(undefined);
  });

  it('clones objects deeply', () => {
    const source = { a: 1, nested: { b: 2, deeper: { c: 3 } } };
    const cloned = cloneDeep(source);

    expect(cloned).toEqual(source);
    expect(cloned).not.toBe(source);
    expect(cloned.nested).not.toBe(source.nested);
    expect(cloned.nested.deeper).not.toBe(source.nested.deeper);
  });

  it('clones arrays deeply', () => {
    const source = [{ a: 1 }, { b: 2 }];
    const cloned = cloneDeep(source);

    expect(cloned).toEqual(source);
    expect(cloned).not.toBe(source);
    expect(cloned[0]).not.toBe(source[0]);
  });

  it('copies Uint8Array contents into a new instance', () => {
    const source = new Uint8Array([1, 2, 3]);
    const cloned = cloneDeep(source);

    expect(cloned).toEqual(source);
    expect(cloned).not.toBe(source);

    cloned[0] = 9;
    expect(source[0]).toBe(1);
  });

  it('clones Date and RegExp instances and ignores prototype properties', () => {
    const date = new Date('2026-01-01T00:00:00.000Z');
    const regex = /abc/gi;
    const proto = { inherited: 'skip' };
    const obj = Object.assign(Object.create(proto) as Record<string, unknown>, { own: 1, date, regex });

    const cloned = cloneDeep(obj);

    expect(cloned.own).toBe(1);
    expect('inherited' in cloned).toBe(false);
    expect(cloned.date).toEqual(date);
    expect(cloned.date).not.toBe(date);
    expect(cloned.regex).toEqual(regex);
    expect(cloned.regex).not.toBe(regex);
  });

  it('throws on unsupported types', () => {
    expect(() => cloneDeep(() => {})).toThrow('Unknown value type');
  });
});
