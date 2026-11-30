/**
 * Sorting.js
 * Merge Sort and Quick Sort implementations used to sort job listings.
 *
 * Merge Sort
 *   Time  : O(n log n) — best, average, worst
 *   Space : O(n)       — auxiliary array
 *   Stable: YES
 *   Used for: sort by salary (preserves original order for equal salaries)
 *
 * Quick Sort (Lomuto partition scheme)
 *   Time  : O(n log n) average,  O(n²) worst (sorted input)
 *   Space : O(log n)   call stack
 *   Stable: NO
 *   Used for: sort by title A→Z (in-place)
 */

/** Merge Sort — returns a new sorted array */
export function mergeSort(arr, cmp) {
  if (arr.length <= 1) return arr;
  const mid = arr.length >> 1;
  const L   = mergeSort(arr.slice(0, mid), cmp);
  const R   = mergeSort(arr.slice(mid),    cmp);
  return _merge(L, R, cmp);
}

function _merge(L, R, cmp) {
  const out = [];
  let i = 0, j = 0;
  while (i < L.length && j < R.length) {
    if (cmp(L[i], R[j]) <= 0) out.push(L[i++]);
    else                       out.push(R[j++]);
  }
  while (i < L.length) out.push(L[i++]);
  while (j < R.length) out.push(R[j++]);
  return out;
}

/** Quick Sort — sorts arr in-place between indices lo and hi */
export function quickSort(arr, lo, hi, cmp) {
  if (lo >= hi) return;
  const p = _lomutoPartition(arr, lo, hi, cmp);
  quickSort(arr, lo,     p - 1, cmp);
  quickSort(arr, p + 1,  hi,    cmp);
}

function _lomutoPartition(arr, lo, hi, cmp) {
  const pivot = arr[hi];
  let i = lo - 1;
  for (let j = lo; j < hi; j++) {
    if (cmp(arr[j], pivot) <= 0) {
      i++;
      [arr[i], arr[j]] = [arr[j], arr[i]];
    }
  }
  [arr[i + 1], arr[hi]] = [arr[hi], arr[i + 1]];
  return i + 1;
}
