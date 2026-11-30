/**
 * Search.js
 * Binary Search and Linear Search on job listings.
 *
 * Binary Search (lower-bound)
 *   Precondition: array must be sorted by the key field
 *   Time  : O(log n)
 *   Space : O(1)
 *
 * Linear Search
 *   No precondition
 *   Time  : O(n)
 *   Space : O(1)
 *
 * Binary is O(log n) vs O(n) — exponentially faster on large datasets.
 */

/**
 * Binary search — lower bound.
 * Returns the index of the first element where arr[i][key] >= target.
 * Also returns a step-by-step trace array for the DSA internals page.
 */
export function binarySearchLower(arr, target, key = 'salary') {
  let lo   = 0;
  let hi   = arr.length;
  const trace = [];
  let step = 0;

  trace.push(`Array length: ${arr.length}  |  Target ${key} ≥ ${target}`);

  while (lo < hi) {
    step++;
    const mid = (lo + hi) >> 1;
    const val = arr[mid][key];
    trace.push(`Step ${step}: lo=${lo}  hi=${hi}  mid=${mid}  arr[mid].${key}=${val}`);

    if (val < target) {
      trace.push(`  → ${val} < ${target}  →  move lo to ${mid + 1}`);
      lo = mid + 1;
    } else {
      trace.push(`  → ${val} ≥ ${target}  →  move hi to ${mid}`);
      hi = mid;
    }
  }

  trace.push(`Result: lower-bound index = ${lo}  (${arr.length - lo} items match)  |  Steps taken: ${step}`);
  return { index: lo, trace };
}

/**
 * Linear search — returns all items where item[key] >= target.
 * Used as the O(n) comparison baseline.
 */
export function linearSearch(arr, target, key = 'salary') {
  const result = [];
  for (const item of arr) {
    if (item[key] >= target) result.push(item);
  }
  return result;
}
