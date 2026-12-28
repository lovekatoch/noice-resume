/**
 * Deep merge two objects by overriding target with fields in source.
 * Returns a fresh result; never mutates the caller's `target`.
 * Dangerous prototype-changing keys (__proto__, prototype, constructor)
 * are skipped so that source cannot pollute the result's prototype.
 */
type DeepMergeResult = Record<string, unknown>;

const SKIP_KEYS = new Set(["__proto__", "prototype", "constructor", "_"]);

const isObject = (item: unknown): item is Record<string, unknown> =>
  item != null && typeof item === "object" && !Array.isArray(item);

/**
 * Deep merge two objects by overriding target with fields in source.
 * Returns a fresh result; never mutates the caller's `target`.
 */
export const deepMerge = <T extends object>(
  target: T,
  source: Record<string, unknown>,
  level = 0,
): T => {
  const result = structuredClone(target) as unknown as DeepMergeResult;
  if (!source || Object.keys(source).length === 0) {
    return result as unknown as T;
  }
  for (const key in source) {
    if (SKIP_KEYS.has(key)) {
      continue;
    }
    const sourceValue = source[key];
    if (!isObject(sourceValue)) {
      result[key] = sourceValue;
    } else {
      const existing = result[key];
      const base = isObject(existing) ? existing : {};
      result[key] = deepMerge(base, sourceValue, level + 1);
    }
  }
  return result as unknown as T;
};
