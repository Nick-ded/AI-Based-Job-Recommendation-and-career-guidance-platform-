/**
 * MinHeap.js
 * Binary min-heap of fixed size K — used for Top-K job selection.
 *
 * The heap stores the K *highest* scoring items by keeping the
 * *minimum* score at the root.  When a new item arrives:
 *   - if heap size < K  → push and sift-up
 *   - else if item.score > root.score → replace root and sift-down
 *   - otherwise → discard (item is worse than everything in heap)
 *
 * Complexity:
 *   push(item)   → O(log K)
 *   topK()       → O(K log K)   to sort K results
 *   Space        → O(K)
 *
 * Array representation:
 *   parent(i)      = Math.floor((i - 1) / 2)
 *   leftChild(i)   = 2*i + 1
 *   rightChild(i)  = 2*i + 2
 */

export class MinHeap {
  constructor(k) {
    this.k = k;
    this.h = [];        // internal array
  }

  /** Sift element at index i upward until heap property is restored */
  _siftUp(i) {
    while (i > 0) {
      const parent = (i - 1) >> 1;
      if (this.h[parent].score <= this.h[i].score) break;
      [this.h[parent], this.h[i]] = [this.h[i], this.h[parent]];
      i = parent;
    }
  }

  /** Sift element at index i downward until heap property is restored */
  _siftDown(i) {
    const n = this.h.length;
    while (true) {
      let smallest = i;
      const l = 2 * i + 1;
      const r = 2 * i + 2;
      if (l < n && this.h[l].score < this.h[smallest].score) smallest = l;
      if (r < n && this.h[r].score < this.h[smallest].score) smallest = r;
      if (smallest === i) break;
      [this.h[smallest], this.h[i]] = [this.h[i], this.h[smallest]];
      i = smallest;
    }
  }

  /** Push a scored item into the heap */
  push(item) {
    if (this.h.length < this.k) {
      this.h.push(item);
      this._siftUp(this.h.length - 1);
    } else if (item.score > this.h[0].score) {
      this.h[0] = item;       // replace minimum
      this._siftDown(0);
    }
    // else: item.score <= minimum → discard
  }

  /** Return all K items sorted by score descending (highest first) */
  topK() {
    // Extract-min on a copy to get ascending order, then reverse
    const copy = [...this.h];
    const asc  = [];
    while (copy.length) {
      let mi = 0;
      for (let i = 1; i < copy.length; i++)
        if (copy[i].score < copy[mi].score) mi = i;
      asc.push(copy.splice(mi, 1)[0]);
    }
    return asc.reverse(); // highest score first
  }

  /** Snapshot of internal array for visualisation */
  snapshot() {
    return this.h.map((item, i) => ({
      idx    : i,
      parent : i === 0 ? null : (i - 1) >> 1,
      left   : 2 * i + 1 < this.h.length ? 2 * i + 1 : null,
      right  : 2 * i + 2 < this.h.length ? 2 * i + 2 : null,
      title  : item.title,
      score  : item.score,
    }));
  }
}
