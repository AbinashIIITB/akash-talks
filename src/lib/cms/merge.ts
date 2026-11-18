// Deep-merge used by the server runtime (content.ts / store.ts) and by the admin editor (client).
// No server-only imports in this file.
//
// Rules:
//  - plain objects merge recursively (keys only in the stored doc are kept)
//  - arrays and scalars in the stored doc replace the default
//  - null / undefined in the stored doc keep the default

export function isPlainObject(value: unknown): value is Record<string, unknown> {
  if (value === null || typeof value !== 'object') return false;
  const proto = Object.getPrototypeOf(value);
  return proto === Object.prototype || proto === null;
}

function cloneObjects(value: unknown): unknown {
  if (isPlainObject(value)) {
    const out: Record<string, unknown> = {};
    for (const k of Object.keys(value)) out[k] = cloneObjects(value[k]);
    return out;
  }
  // Arrays are returned by reference (never mutated by the runtime); scalars are immutable.
  return value;
}

function mergeValue(base: unknown, stored: unknown): unknown {
  if (stored === null || stored === undefined) return cloneObjects(base);
  if (isPlainObject(stored) && isPlainObject(base)) {
    const out: Record<string, unknown> = {};
    for (const k of Object.keys(base)) out[k] = cloneObjects(base[k]);
    for (const k of Object.keys(stored)) {
      out[k] = mergeValue(base[k], stored[k]);
    }
    return out;
  }
  return cloneObjects(stored);
}

/** Returns `defaults` deep-merged with `stored`. Neither argument is mutated. */
export function deepMerge<T>(defaults: T, stored: unknown): T {
  return mergeValue(defaults, stored) as T;
}

// ---------------------------------------------------------------- diff (used by records-store.ts)

/** Structural equality for JSON-like values (objects ignore key order, arrays compare in order). */
export function deepEqual(a: unknown, b: unknown): boolean {
  if (a === b) return true;
  if (Array.isArray(a) || Array.isArray(b)) {
    if (!Array.isArray(a) || !Array.isArray(b) || a.length !== b.length) return false;
    return a.every((item, i) => deepEqual(item, b[i]));
  }
  if (isPlainObject(a) && isPlainObject(b)) {
    const ka = Object.keys(a).filter((k) => a[k] !== undefined);
    const kb = Object.keys(b).filter((k) => b[k] !== undefined);
    if (ka.length !== kb.length) return false;
    return ka.every((k) => Object.prototype.hasOwnProperty.call(b, k) && deepEqual(a[k], b[k]));
  }
  return false;
}

const UNCHANGED = Symbol('unchanged');

function diffValue(base: unknown, next: unknown): unknown {
  // The merge keeps the default for null/undefined, so "no value" can never be stored: treat it as unchanged.
  if (next === null || next === undefined) return UNCHANGED;
  if (isPlainObject(base) && isPlainObject(next)) {
    const out: Record<string, unknown> = {};
    for (const k of Object.keys(next)) {
      const d = diffValue(base[k], next[k]);
      if (d !== UNCHANGED) out[k] = d;
    }
    return Object.keys(out).length === 0 ? UNCHANGED : out;
  }
  // Arrays and scalars replace as a whole; plain objects over a non-object base are stored whole.
  return deepEqual(base, next) ? UNCHANGED : cloneObjects(next);
}

/**
 * The smallest object `patch` such that `deepMerge(bundled, patch)` deep-equals `full`
 * (arrays and scalars that differ are stored whole, objects are stored key by key).
 * Returns `{}` when nothing differs. Limitation shared with deepMerge: a key that exists in `bundled`
 * but is missing / null in `full` is treated as unchanged (the editor stores '' or [] to clear a value).
 */
export function diff<T extends Record<string, unknown>>(bundled: T | undefined | null, full: Record<string, unknown>): Record<string, unknown> {
  if (!isPlainObject(bundled)) return cloneObjects(full) as Record<string, unknown>;
  const d = diffValue(bundled, full);
  return d === UNCHANGED ? {} : (d as Record<string, unknown>);
}
