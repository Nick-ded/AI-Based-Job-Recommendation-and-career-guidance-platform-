/**
 * Scoring.js
 * Jaccard Similarity and Cosine Similarity for user–job matching.
 *
 * Both operate on binary skill vectors (1 = skill present, 0 = absent).
 *
 * Jaccard Similarity
 *   J(A, B) = |A ∩ B| / |A ∪ B|
 *   Range: [0, 1]
 *   Good for: measuring overlap when set sizes vary.
 *
 * Cosine Similarity
 *   cos(A, B) = (A · B) / (‖A‖ × ‖B‖)
 *   Range: [0, 1]  for non-negative vectors
 *   Good for: direction similarity regardless of magnitude.
 *
 * Combined Score = 0.5 × Jaccard + 0.5 × Cosine
 *   This score feeds the Min-Heap for Top-K selection.
 */

import { normalise } from '../utils.js';

/**
 * Jaccard similarity between two skill arrays.
 * @param {string[]} a - user skills
 * @param {string[]} b - job required skills
 * @returns {number} [0, 1]
 */
export function jaccard(a, b) {
  const A = new Set(a.map(normalise));
  const B = new Set(b.map(normalise));
  let intersection = 0;
  for (const x of A) if (B.has(x)) intersection++;
  const union = new Set([...A, ...B]).size;
  return union === 0 ? 0 : intersection / union;
}

/**
 * Cosine similarity between two skill arrays (binary vectors).
 * @param {string[]} a - user skills
 * @param {string[]} b - job required skills
 * @returns {number} [0, 1]
 */
export function cosine(a, b) {
  const A = new Set(a.map(normalise));
  const B = new Set(b.map(normalise));
  let dot = 0;
  for (const x of A) if (B.has(x)) dot++;
  const magA = Math.sqrt(A.size);
  const magB = Math.sqrt(B.size);
  return (magA === 0 || magB === 0) ? 0 : dot / (magA * magB);
}

/**
 * Combined score = 0.5 × Jaccard + 0.5 × Cosine.
 * Returns an object with all three scores for transparency.
 */
export function combinedScore(userSkills, jobSkills) {
  const j = jaccard(userSkills, jobSkills);
  const c = cosine(userSkills,  jobSkills);
  return {
    jaccard  : j,
    cosine   : c,
    combined : 0.5 * j + 0.5 * c,
  };
}
