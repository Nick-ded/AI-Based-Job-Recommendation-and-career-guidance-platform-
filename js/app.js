/**
 * app.js
 * Entry point — wires all DSA structures, data, and UI pages together.
 */

import { HashTable }     from './dsa/HashTable.js';
import { InvertedIndex } from './dsa/InvertedIndex.js';
import { Trie }          from './dsa/Trie.js';
import { MinHeap }       from './dsa/MinHeap.js';
import { Graph }         from './dsa/Graph.js';
import { mergeSort, quickSort } from './dsa/Sorting.js';
import { binarySearchLower, linearSearch } from './dsa/Search.js';
import { combinedScore } from './dsa/Scoring.js';
import { normalise, makeJobId } from './utils.js';

import { SKILL_LIBRARY, ROLE_SKILLS, SKILL_EFFORT } from '../data/skills.js';
import { SAMPLE_JOBS }  from '../data/jobs.js';
import { ROLE_EDGES }   from '../data/graph.js';

import { initProfilePage }    from './ui/profilePage.js';
import { initJobsPage }       from './ui/jobsPage.js';
import { initRecommendPage }  from './ui/recommendPage.js';
import { initSkillGapPage }   from './ui/skillGapPage.js';
import { initDSAPage }        from './ui/dsaPage.js';
import { initComplexityPage } from './ui/complexityPage.js';

/* ══════════════════════════════════════
   GLOBAL STATE  (shared across modules)
   ══════════════════════════════════════ */
export const state = {
  jobsHT     : new HashTable(64),
  invIdx     : new InvertedIndex(),
  trie       : new Trie(),
  roleGraph  : new Graph(),
  skillGraph : new Graph(),

  userSkills  : [],
  jobCounter  : 1,
  lastTopK    : [],   // saved results from last recommendation run
  lastHeap    : null, // saved heap for DSA visualiser

  ROLE_SKILLS,
  SKILL_EFFORT,
  SKILL_LIBRARY,

  // expose DSA helpers for UI modules
  mergeSort,
  quickSort,
  binarySearchLower,
  linearSearch,
  combinedScore,
  normalise,
  makeJobId,
  MinHeap,
};

/* ══════════════════════════════════════
   BUILD ROLE GRAPH
   ══════════════════════════════════════ */
for (const [a, b, w] of ROLE_EDGES) {
  state.roleGraph.addUndirected(a, b, w);
}

/* ══════════════════════════════════════
   BUILD SKILL GRAPH
   Each skill in a role is connected to every other skill in that role.
   Edge weight = SKILL_EFFORT of the destination skill.
   This powers Dijkstra's learning-path on the Skill Gap page.
   ══════════════════════════════════════ */
for (const skills of Object.values(ROLE_SKILLS)) {
  for (const a of skills) {
    state.skillGraph.addNode(a);
    for (const b of skills) {
      if (a !== b) {
        state.skillGraph.addEdge(a, b, SKILL_EFFORT[normalise(b)] || 2);
      }
    }
  }
}

/* ══════════════════════════════════════
   SEED TRIE
   ══════════════════════════════════════ */
for (const s of SKILL_LIBRARY) {
  state.trie.insert(s);
}

/* ══════════════════════════════════════
   LOAD SAMPLE JOBS
   ══════════════════════════════════════ */
export function loadSampleData() {
  for (const s of SAMPLE_JOBS) {
    const id  = makeJobId(state.jobCounter++);
    const job = { ...s, id, posted: new Date().toLocaleDateString('en-IN') };
    state.jobsHT.set(id, job);
    for (const sk of s.skills) {
      state.invIdx.add(sk, id);
      state.trie.insert(sk);
    }
  }
}

/* ══════════════════════════════════════
   RUN RECOMMENDATIONS + SKILL GAP
   Called from Profile page button.
   ══════════════════════════════════════ */
export function runAll() {
  const K        = 5;
  const heap     = new MinHeap(K);
  const name     = document.getElementById('p-name').value.trim() || 'User';
  const role     = document.getElementById('p-role').value;
  const allJobs  = state.jobsHT.all();

  if (!allJobs.length) {
    alert('No jobs loaded. Sample data should have loaded automatically.');
    return;
  }

  /* ── Step 1: Inverted Index candidate retrieval ── */
  let candidates;
  if (state.userSkills.length > 0) {
    const ids  = state.invIdx.getCandidates(state.userSkills);
    candidates = ids.map(id => state.jobsHT.get(id)).filter(Boolean);
    if (!candidates.length) candidates = allJobs;   // cold-start fallback
  } else {
    // Cold start: use role-based defaults
    candidates = allJobs.filter(j => j.role === role);
    if (!candidates.length) candidates = allJobs;
  }

  /* ── Step 2: Score each candidate and push to Min-Heap ── */
  const refSkills = state.userSkills.length ? state.userSkills : (ROLE_SKILLS[role] || []);
  for (const job of candidates) {
    const scores = combinedScore(refSkills, job.skills);
    heap.push({ ...job, ...scores, score: scores.combined });
  }

  state.lastHeap = heap;
  state.lastTopK = heap.topK();

  /* ── Navigate to Recommendations page ── */
  navigateTo('recommend');
}

/* ══════════════════════════════════════
   NAVIGATION
   ══════════════════════════════════════ */
export function navigateTo(pageId) {
  document.querySelectorAll('.page').forEach(p => p.classList.remove('active'));
  document.querySelectorAll('.nav-tab').forEach(t => t.classList.remove('active'));
  document.getElementById('page-' + pageId).classList.add('active');
  document.querySelector(`[data-page="${pageId}"]`).classList.add('active');
  // notify page-specific init hooks
  window.dispatchEvent(new CustomEvent('pagechange', { detail: pageId }));
}

/* ══════════════════════════════════════
   BOOT
   ══════════════════════════════════════ */
document.addEventListener('DOMContentLoaded', () => {
  // Nav click handlers
  document.querySelectorAll('.nav-tab').forEach(btn => {
    btn.addEventListener('click', () => navigateTo(btn.dataset.page));
  });

  // Load sample data
  loadSampleData();

  // Init all pages
  initProfilePage(state, runAll);
  initJobsPage(state);
  initRecommendPage(state);
  initSkillGapPage(state);
  initDSAPage(state);
  initComplexityPage(state);
});
