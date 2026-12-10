import type { WritableDeep } from 'type-fest';

/**
 * Deep clones a value of any supported type.
 *
 * @param value - The value to clone.
 *
 * @returns - The cloned value.
 *
 * @throws {Error} - If the value is of an unknown type.
 */
export function cloneDeep<T = any>(value: T): WritableDeep<T> {
  const type = typeof value;
  if (value === null || ['undefined', 'number', 'string', 'boolean', 'symbol', 'bigint'].includes(type)) {
    return value as WritableDeep<T>;
  }

  if (type === 'object') {
    if (Array.isArray(value)) {
      return value.map((item) => cloneDeep(item)) as WritableDeep<T>;
    }

    if (value instanceof Uint8Array) {
      return new Uint8Array(value) as WritableDeep<T>;
    }

    if (value instanceof Date) {
      return new Date(value.getTime()) as WritableDeep<T>;
    }

    if (value instanceof RegExp) {
      return new RegExp(value.source, value.flags) as WritableDeep<T>;
    }

    const source = value as Record<string, unknown>;
    const cloned: Record<string, any> = {};
    for (const key of Object.keys(source)) {
      cloned[key] = cloneDeep(source[key]);
    }

    return cloned as WritableDeep<T>;
  }

  throw new Error('Unknown value type');
}
