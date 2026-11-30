/**
 * HashTable.js
 * Separate-chaining hash table.
 *
 * Complexity:
 *   Insert  → O(1) average, O(n) worst (all keys in one bucket)
 *   Search  → O(1) average, O(n) worst
 *   Delete  → O(1) average, O(n) worst
 *   Space   → O(n)
 *
 * Hash function: polynomial rolling hash
 *   h = (h * 31 + charCode) % size
 */

export class HashTable {
  constructor(size = 64) {
    this.size    = size;
    this.buckets = Array.from({ length: size }, () => []); // array of chains
    this.count   = 0;
  }

  /** Polynomial rolling hash */
  _hash(key) {
    let h = 0;
    const s = String(key);
    for (let i = 0; i < s.length; i++) {
      h = (h * 31 + s.charCodeAt(i)) % this.size;
    }
    return h;
  }

  /** Insert or update a key-value pair */
  set(key, value) {
    const b     = this._hash(key);
    const chain = this.buckets[b];
    const idx   = chain.findIndex(e => e[0] === key);
    if (idx >= 0) {
      chain[idx][1] = value;          // update existing
    } else {
      chain.push([key, value]);       // new entry
      this.count++;
    }
  }

  /** Retrieve value for key; returns null if not found */
  get(key) {
    const chain = this.buckets[this._hash(key)];
    const entry = chain.find(e => e[0] === key);
    return entry ? entry[1] : null;
  }

  /** Remove a key; returns true if deleted */
  delete(key) {
    const b     = this._hash(key);
    const chain = this.buckets[b];
    const idx   = chain.findIndex(e => e[0] === key);
    if (idx < 0) return false;
    chain.splice(idx, 1);
    this.count--;
    return true;
  }

  /** Return all stored values */
  all() {
    const out = [];
    for (const chain of this.buckets)
      for (const [, v] of chain) out.push(v);
    return out;
  }

  /** Load factor = count / size (ideal < 0.75) */
  loadFactor() {
    return (this.count / this.size).toFixed(2);
  }

  /** Top N non-empty buckets for visualisation */
  topBuckets(n = 10) {
    return this.buckets
      .map((b, i) => ({ idx: i, len: b.length, keys: b.map(e => e[0]) }))
      .filter(x => x.len > 0)
      .sort((a, b) => b.len - a.len)
      .slice(0, n);
  }
}
