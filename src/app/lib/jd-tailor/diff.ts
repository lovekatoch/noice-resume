/**
 * Small diff helpers for JobMatch suggestions.
 * - Word-level diff renders the read-only "before" text with changed words
 *   highlighted.
 * - Bullet-level alignment detects rewritten, removed, and added bullets.
 * - Trivial-change detection lets us skip one-word cosmetic rewrites.
 */

export interface WordSegment {
  text: string;
  changed: boolean;
}

function normalizeWord(token: string): string {
  return token
    .toLowerCase()
    .replace(/^[^a-z0-9]+/, "")
    .replace(/[^a-z0-9]+$/, "");
}

function lcsLength(a: string[], b: string[]): number {
  const m = a.length;
  const n = b.length;
  if (m === 0 || n === 0) return 0;
  // Rolling two-row DP to keep memory small.
  let prev = new Array<number>(n + 1).fill(0);
  let curr = new Array<number>(n + 1).fill(0);
  for (let i = 1; i <= m; i++) {
    curr[0] = 0;
    for (let j = 1; j <= n; j++) {
      if (a[i - 1] === b[j - 1]) {
        curr[j] = prev[j - 1] + 1;
      } else {
        curr[j] = Math.max(prev[j], curr[j - 1]);
      }
    }
    [prev, curr] = [curr, prev];
  }
  return prev[n];
}

/**
 * Split `before` into display segments; words that were changed/removed in
 * `after` are flagged so the UI can highlight them.
 */
export function diffWordSegments(before: string, after: string): WordSegment[] {
  const beforeParts = before.split(/(\s+)/).filter(Boolean);
  const afterParts = after.split(/(\s+)/).filter(Boolean);
  const norm = (token: string) =>
    /^\s+$/.test(token) ? " " : normalizeWord(token) || token.toLowerCase();

  const a = beforeParts.map(norm);
  const b = afterParts.map(norm);
  const m = a.length;
  const n = b.length;

  const dp: number[][] = Array.from({ length: m + 1 }, () =>
    new Array<number>(n + 1).fill(0)
  );
  for (let i = m - 1; i >= 0; i--) {
    for (let j = n - 1; j >= 0; j--) {
      dp[i][j] =
        a[i] === b[j]
          ? dp[i + 1][j + 1] + 1
          : Math.max(dp[i + 1][j], dp[i][j + 1]);
    }
  }

  const matched = new Array<boolean>(m).fill(false);
  let i = 0;
  let j = 0;
  while (i < m && j < n) {
    if (a[i] === b[j]) {
      matched[i] = true;
      i++;
      j++;
    } else if (dp[i + 1][j] >= dp[i][j + 1]) {
      i++;
    } else {
      j++;
    }
  }

  return beforeParts.map((text, index) => ({
    text,
    changed: !matched[index] && !/^\s+$/.test(text),
  }));
}

export interface BulletDiffRow {
  type: "unchanged" | "changed" | "removed" | "added";
  before?: string;
  after?: string;
  beforeIndex?: number;
  afterIndex?: number;
}

function bulletWords(text: string): Set<string> {
  return new Set(
    (text.toLowerCase().match(/[a-z0-9][a-z0-9+#./%-]*/g) || []).filter(
      (w) => w.length > 2
    )
  );
}

function bulletSimilarity(a: string, b: string): number {
  if (a === b) return 1;
  const wa = bulletWords(a);
  const wb = bulletWords(b);
  if (wa.size === 0 || wb.size === 0) return 0;
  let overlap = 0;
  wa.forEach((w) => {
    if (wb.has(w)) overlap++;
  });
  return overlap / new Set([...wa, ...wb]).size;
}

export function diffBullets(
  beforeBullets: string[],
  afterBullets: string[]
): BulletDiffRow[] {
  const m = beforeBullets.length;
  const n = afterBullets.length;
  const cost: number[][] = Array.from({ length: m + 1 }, () =>
    new Array<number>(n + 1).fill(0)
  );
  for (let i = 0; i <= m; i++) cost[i][0] = i;
  for (let j = 0; j <= n; j++) cost[0][j] = j;

  const subCost = (i: number, j: number): number => {
    const a = beforeBullets[i - 1];
    const b = afterBullets[j - 1];
    if (a === b) return 0;
    // Pair rewritten bullets only when they are clearly related; otherwise
    // prefer showing a separate removed + added bullet.
    return bulletSimilarity(a, b) >= 0.3 ? 1 : 2.5;
  };

  for (let i = 1; i <= m; i++) {
    for (let j = 1; j <= n; j++) {
      const replace = cost[i - 1][j - 1] + subCost(i, j);
      const remove = cost[i - 1][j] + 1;
      const add = cost[i][j - 1] + 1;
      cost[i][j] = Math.min(replace, remove, add);
    }
  }

  const rows: BulletDiffRow[] = [];
  let i = m;
  let j = n;
  while (i > 0 || j > 0) {
    if (i > 0 && j > 0) {
      const same = beforeBullets[i - 1] === afterBullets[j - 1];
      const replace = cost[i - 1][j - 1] + subCost(i, j);
      if (Math.abs(cost[i][j] - replace) < 1e-9) {
        rows.push({
          type: same ? "unchanged" : "changed",
          before: beforeBullets[i - 1],
          after: afterBullets[j - 1],
          beforeIndex: i - 1,
          afterIndex: j - 1,
        });
        i--;
        j--;
        continue;
      }
    }
    if (i > 0 && Math.abs(cost[i][j] - (cost[i - 1][j] + 1)) < 1e-9) {
      rows.push({
        type: "removed",
        before: beforeBullets[i - 1],
        beforeIndex: i - 1,
      });
      i--;
      continue;
    }
    if (j > 0 && Math.abs(cost[i][j] - (cost[i][j - 1] + 1)) < 1e-9) {
      rows.push({
        type: "added",
        after: afterBullets[j - 1],
        afterIndex: j - 1,
      });
      j--;
      continue;
    }
    // Safety fallback in case of unexpected DP state
    if (i > 0) i--;
    else if (j > 0) j--;
  }
  rows.reverse();
  return rows;
}

function words(text: string): string[] {
  return text.toLowerCase().match(/[a-z0-9][a-z0-9+#./%-]*/g) || [];
}

/**
 * True when the change is just a one-word swap / cosmetic tweak with no
 * substantive difference. Structural add/remove changes are never trivial.
 */
export function isTrivialChange(before: string, after: string): boolean {
  const a = words(before);
  const b = words(after);
  if (a.length === 0 || b.length === 0) return false;
  if (a.join(" ") === b.join(" ")) return true;
  const lcs = lcsLength(a, b);
  const changedWords = Math.max(a.length, b.length) - lcs;
  return changedWords <= 1;
}
