/**
 * InvertedIndex.js
 * Maps  skill (normalised) → Set of job IDs.
 *
 * Complexity:
 *   add(skill, jobId)        → O(1)
 *   getCandidates(skills[])  → O(k)  where k = total matching job IDs
 *   remove(jobId)            → O(S)  where S = number of unique skills
 *   Space                    → O(n · s)  n=jobs, s=avg skills per job
 */

import { normalise } from '../utils.js';

export class InvertedIndex {
  constructor() {
    this.index = Object.create(null); // skill → Set<jobId>
  }

  /** Add a job ID under a skill */
  add(skill, jobId) {
    const key = normalise(skill);
    if (!this.index[key]) this.index[key] = new Set();
    this.index[key].add(jobId);
  }

  /** Remove a job ID from every skill entry (called on job delete) */
  remove(jobId) {
    for (const key in this.index) {
      this.index[key].delete(jobId);
      if (this.index[key].size === 0) delete this.index[key];
    }
  }

  /** Return union of job IDs for a list of skills — no full scan */
  getCandidates(skills) {
    const ids = new Set();
    for (const s of skills) {
      const key = normalise(s);
      if (this.index[key]) {
        for (const id of this.index[key]) ids.add(id);
      }
    }
    return [...ids];
  }

  /** Number of distinct skill keys indexed */
  keyCount() {
    return Object.keys(this.index).length;
  }

  /** All indexed skill keys */
  keys() {
    return Object.keys(this.index);
  }
}
