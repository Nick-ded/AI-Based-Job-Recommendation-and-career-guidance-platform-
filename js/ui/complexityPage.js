/**
 * ui/complexityPage.js
 * Complexity Analysis page — full table, formulas, live benchmark.
 */

import { normalise } from '../utils.js';

export function initComplexityPage(state) {
  window.addEventListener('pagechange', e => {
    if (e.detail === 'complexity') updateStats(state);
  });
  document.getElementById('c-bench-btn').addEventListener('click', () => runBenchmark(state));
}

function updateStats(state) {
  document.getElementById('c-stat-jobs').textContent  = state.jobsHT.count;
  document.getElementById('c-stat-skills').textContent = state.trie.size;
  document.getElementById('c-stat-roles').textContent  = state.roleGraph.nodeCount();
  document.getElementById('c-stat-edges').textContent  = state.roleGraph.edgeCount() + state.skillGraph.edgeCount();
}

function runBenchmark(state) {
  const jobs = state.jobsHT.all();
  const el   = document.getElementById('c-bench-out');
  if (jobs.length < 5) {
    el.innerHTML = '<div class="alert alert-warn">Load at least 5 jobs first.</div>';
    return;
  }

  const RUNS   = 5000;
  const rows   = [];
  const ref    = state.userSkills.length ? state.userSkills : ['Python', 'Linux'];

  // 1. Hash table lookup
  let t = performance.now();
  for (let i = 0; i < RUNS; i++) state.jobsHT.get(jobs[i % jobs.length].id);
  rows.push(['Hash Table get(id)', `${RUNS}×`, `${(performance.now()-t).toFixed(2)} ms`, 'O(1) avg', 'o-green']);

  // 2. Inverted index vs full scan
  const testSkills = ['Python', 'Linux'];
  t = performance.now();
  for (let i = 0; i < RUNS; i++) state.invIdx.getCandidates(testSkills);
  const iiTime = (performance.now()-t).toFixed(2);
  rows.push(['Inverted Index getCandidates()', `${RUNS}×`, `${iiTime} ms`, 'O(k)', 'o-green']);

  t = performance.now();
  for (let i = 0; i < RUNS; i++)
    jobs.filter(j => j.skills.some(s => testSkills.map(normalise).includes(normalise(s))));
  rows.push(['Full scan (baseline)', `${RUNS}×`, `${(performance.now()-t).toFixed(2)} ms`, 'O(n)', 'o-red']);

  // 3. Trie search
  t = performance.now();
  for (let i = 0; i < RUNS; i++) state.trie.search('py', 10);
  rows.push(['Trie.search("py")', `${RUNS}×`, `${(performance.now()-t).toFixed(2)} ms`, 'O(L+r)', 'o-green']);

  // 4. Merge sort
  t = performance.now();
  for (let i = 0; i < 500; i++) state.mergeSort([...jobs], (a,b) => b.salary - a.salary);
  rows.push(['Merge Sort (salary)', '500×', `${(performance.now()-t).toFixed(2)} ms`, 'O(n log n)', 'o-yellow']);

  // 5. Quick sort
  t = performance.now();
  for (let i = 0; i < 500; i++) { const a=[...jobs]; state.quickSort(a,0,a.length-1,(x,y)=>x.salary-y.salary); }
  rows.push(['Quick Sort (salary)', '500×', `${(performance.now()-t).toFixed(2)} ms`, 'O(n log n)', 'o-yellow']);

  // 6. Binary search
  const sorted = state.mergeSort([...jobs], (a,b)=>a.salary-b.salary);
  t = performance.now();
  for (let i = 0; i < RUNS; i++) state.binarySearchLower(sorted, 10, 'salary');
  rows.push(['Binary Search (salary ≥ 10)', `${RUNS}×`, `${(performance.now()-t).toFixed(2)} ms`, 'O(log n)', 'o-green']);

  // 7. Scoring
  t = performance.now();
  for (let i = 0; i < RUNS; i++) state.combinedScore(ref, jobs[i % jobs.length].skills);
  rows.push(['Jaccard + Cosine scoring', `${RUNS}×`, `${(performance.now()-t).toFixed(2)} ms`, 'O(|A|+|B|)', 'o-green']);

  // 8. BFS on role graph
  t = performance.now();
  for (let i = 0; i < RUNS; i++) state.roleGraph.bfs('Security Analyst');
  rows.push(['Graph BFS', `${RUNS}×`, `${(performance.now()-t).toFixed(2)} ms`, 'O(V+E)', 'o-yellow']);

  // 9. Dijkstra on role graph
  t = performance.now();
  for (let i = 0; i < RUNS; i++) state.roleGraph.dijkstra('SOC Analyst', 'ML Engineer');
  rows.push(['Dijkstra shortest path', `${RUNS}×`, `${(performance.now()-t).toFixed(2)} ms`, 'O((V+E) log V)', 'o-yellow']);

  el.innerHTML = `
    <div class="tbl-wrap">
      <table>
        <thead><tr><th>Operation</th><th>Runs</th><th>Total Time</th><th>Complexity</th></tr></thead>
        <tbody>
          ${rows.map(([op,r,t,c,cls]) => `
            <tr>
              <td>${op}</td>
              <td style="color:var(--muted)">${r}</td>
              <td class="tc-cyan mono">${t}</td>
              <td class="${cls} mono">${c}</td>
            </tr>`).join('')}
        </tbody>
      </table>
    </div>`;

  updateStats(state);
}
