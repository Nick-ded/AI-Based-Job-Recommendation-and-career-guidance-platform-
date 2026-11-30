/**
 * ui/dsaPage.js
 * DSA Internals page — step-by-step visualisations for every structure.
 */

export function initDSAPage(state) {
  window.addEventListener('pagechange', e => {
    if (e.detail === 'dsa') {
      showDsaTab('hash-table');
      renderHtVis(state);
    }
  });

  // inner tab switching
  document.querySelectorAll('.dsa-inner-tab').forEach(btn => {
    btn.addEventListener('click', () => {
      showDsaTab(btn.dataset.tab);
      if (btn.dataset.tab === 'hash-table') renderHtVis(state);
      if (btn.dataset.tab === 'heap')       renderHeapVis(state);
      if (btn.dataset.tab === 'graph')      renderGraphVis(state);
    });
  });

  // Trie live demo
  document.getElementById('dsa-trie-input').addEventListener('input', e => {
    runTrieDemo(state, e.target.value);
  });

  // Hash demo
  document.getElementById('dsa-ht-key').addEventListener('input', e => {
    runHtDemo(state, e.target.value);
  });

  // Graph demos
  document.getElementById('dsa-bfs-role').addEventListener('change', () => renderGraphVis(state));
  document.getElementById('dsa-dijk-src').addEventListener('change', () => runDijkstra(state));
  document.getElementById('dsa-dijk-dst').addEventListener('change', () => runDijkstra(state));

  // Sort race
  document.getElementById('dsa-sort-btn').addEventListener('click', () => runSortRace(state));

  // Binary search
  document.getElementById('dsa-bs-btn').addEventListener('click', () => runBinarySearch(state));
}

function showDsaTab(id) {
  document.querySelectorAll('.dsa-panel').forEach(p => p.style.display = 'none');
  document.querySelectorAll('.dsa-inner-tab').forEach(t => t.classList.remove('active'));
  document.getElementById('dsa-panel-' + id).style.display = 'block';
  document.querySelector(`.dsa-inner-tab[data-tab="${id}"]`).classList.add('active');
}

/* ── Hash Table visualiser ── */
function renderHtVis(state) {
  const top = state.jobsHT.topBuckets(10);
  const el  = document.getElementById('dsa-ht-buckets');
  if (!top.length) { el.innerHTML = '<span style="color:var(--muted2);font-size:.8rem">No data.</span>'; return; }
  el.innerHTML = top.map(b => `
    <div style="display:flex;align-items:center;gap:8px;margin-bottom:5px;font-size:.78rem">
      <span style="color:var(--muted);width:70px;flex-shrink:0">Bucket ${b.idx}</span>
      <div style="flex:1;height:14px;background:var(--surface2);border-radius:3px;overflow:hidden">
        <div style="width:${Math.min(100, b.len * 15)}%;height:100%;background:var(--primary);border-radius:3px"></div>
      </div>
      <span style="color:var(--cyan);width:50px;text-align:right">${b.len} item${b.len>1?'s':''}</span>
    </div>`).join('');
  document.getElementById('dsa-ht-stats').innerHTML =
    `Count: <strong>${state.jobsHT.count}</strong> &nbsp;|&nbsp;
     Buckets: <strong>${state.jobsHT.size}</strong> &nbsp;|&nbsp;
     Load factor: <strong>${state.jobsHT.loadFactor()}</strong>`;
}

function runHtDemo(state, key) {
  if (!key) return;
  let h = 0;
  const lines = [`Key: "${key}"  →  computing hash...`];
  for (let i = 0; i < key.length; i++) {
    const prev = h;
    h = (h * 31 + key.charCodeAt(i)) % state.jobsHT.size;
    lines.push(`  char[${i}]='${key[i]}'  code=${key.charCodeAt(i)}  h=(${prev}×31+${key.charCodeAt(i)})%64 = ${h}`);
  }
  lines.push(`→ Bucket index: ${h}`);
  const hit = state.jobsHT.get(key);
  lines.push(hit ? `✓ Found: "${hit.title}" at ${hit.company}` : '(key not in table)');
  document.getElementById('dsa-ht-demo-out').textContent = lines.join('\n');
}

/* ── Trie demo ── */
function runTrieDemo(state, prefix) {
  const trace   = [];
  const results = state.trie.search(prefix, 12, trace);
  const resEl   = document.getElementById('dsa-trie-results');
  const trcEl   = document.getElementById('dsa-trie-trace');

  resEl.innerHTML = results.length
    ? results.map(s => `<span class="pill role" onclick="window._addSkill('${s}')" style="cursor:pointer">${s}</span>`).join('')
    : '<span style="color:var(--muted2);font-size:.8rem">No results.</span>';

  trcEl.textContent = trace.length ? trace.join('\n') : 'Start typing to see traversal trace...';
}

/* ── Min-Heap visualiser ── */
function renderHeapVis(state) {
  const el = document.getElementById('dsa-heap-vis');
  if (!state.lastHeap || !state.lastHeap.h.length) {
    el.innerHTML = '<span style="color:var(--muted2);font-size:.82rem">Run recommendations first to populate the heap.</span>';
    return;
  }
  const snap = state.lastHeap.snapshot();
  el.innerHTML = `
    <div style="font-size:.78rem;color:var(--muted);margin-bottom:.6rem">
      Heap array — index 0 is the minimum (root). Parent of i = ⌊(i−1)/2⌋.
    </div>
    ${snap.map(node => {
      const pct = Math.round(node.score * 100);
      return `<div style="display:flex;align-items:center;gap:8px;margin-bottom:6px">
        <div style="font-size:.72rem;color:var(--muted2);width:120px;flex-shrink:0">
          idx[${node.idx}]&nbsp; p=${node.parent ?? '—'}&nbsp; L=${node.left ?? '—'}&nbsp; R=${node.right ?? '—'}
        </div>
        <div style="flex:1;background:var(--surface2);border-radius:6px;padding:5px 10px;font-size:.8rem;display:flex;justify-content:space-between;align-items:center">
          <span>${node.title}</span>
          <span class="badge ${pct>=60?'badge-green':pct>=35?'badge-yellow':'badge-red'}">${pct}%</span>
        </div>
      </div>`;
    }).join('')}
    <div style="font-size:.74rem;color:var(--muted2);margin-top:.5rem">
      Min-Heap invariant: every parent score ≤ children scores.
      Push: O(log K) · Top-K extraction: O(K log K)
    </div>`;
}

/* ── Graph visualiser ── */
function renderGraphVis(state) {
  const role = document.getElementById('dsa-bfs-role').value;
  const bfs  = state.roleGraph.bfs(role);

  document.getElementById('dsa-bfs-out').innerHTML = `
    <div style="font-size:.78rem;color:var(--muted);margin-bottom:.5rem">
      BFS from <strong>${role}</strong> — O(V+E):
    </div>
    <div class="path-flow">
      ${bfs.map(({ node, level }) =>
        `<span class="path-node ${level===0?'start':''}" style="font-size:.74rem;padding:5px 10px">
          ${node}<br><span style="font-size:.64rem;opacity:.7">L${level}</span>
        </span>
        ${level < bfs[bfs.length-1].level ? '' : ''}`
      ).join('<span class="path-arrow">·</span>')}
    </div>`;

  // Adjacency list display
  const adjList = state.roleGraph.adjacencyList();
  document.getElementById('dsa-adj-list').textContent =
    Object.entries(adjList).map(([n, edges]) => `${n} → [${edges.join(', ')}]`).join('\n');

  runDijkstra(state);
}

function runDijkstra(state) {
  const src = document.getElementById('dsa-dijk-src').value;
  const dst = document.getElementById('dsa-dijk-dst').value;
  if (src === dst) { document.getElementById('dsa-dijk-out').innerHTML = '<span style="color:var(--muted2)">Source and destination are the same.</span>'; return; }
  const { path, cost } = state.roleGraph.dijkstra(src, dst);
  const el = document.getElementById('dsa-dijk-out');
  if (!path.length) { el.innerHTML = '<span style="color:var(--red)">No path found.</span>'; return; }
  el.innerHTML = `
    <div style="font-size:.78rem;color:var(--muted);margin-bottom:.4rem">
      Shortest path (cost = ${cost}) — O((V+E) log V):
    </div>
    <div class="path-flow">
      ${path.map((p, i) => `
        <span class="path-node ${i===0?'start':i===path.length-1?'end':''}" style="font-size:.78rem;padding:6px 12px">${p}</span>
        ${i < path.length-1 ? '<span class="path-arrow">→</span>' : ''}
      `).join('')}
    </div>`;
}

/* ── Sort race ── */
function runSortRace(state) {
  const jobs = state.jobsHT.all();
  const el   = document.getElementById('dsa-sort-out');
  if (jobs.length < 2) { el.innerHTML = '<div class="alert alert-warn">Load at least 2 jobs first.</div>'; return; }
  const RUNS = 1000;

  let t = performance.now();
  for (let i = 0; i < RUNS; i++) state.mergeSort([...jobs], (a, b) => b.salary - a.salary);
  const msTime = (performance.now() - t).toFixed(2);

  t = performance.now();
  for (let i = 0; i < RUNS; i++) { const a = [...jobs]; state.quickSort(a, 0, a.length-1, (x,y) => x.salary-y.salary); }
  const qsTime = (performance.now() - t).toFixed(2);

  t = performance.now();
  for (let i = 0; i < RUNS; i++) [...jobs].sort((a, b) => b.salary - a.salary);
  const biTime = (performance.now() - t).toFixed(2);

  const best = Math.min(+msTime, +qsTime, +biTime);

  el.innerHTML = `
    <div class="tbl-wrap"><table>
      <thead><tr><th>Algorithm</th><th>Complexity</th><th>Stable?</th><th>n</th><th>${RUNS} Runs (ms)</th><th>Per Run (ms)</th><th></th></tr></thead>
      <tbody>
        <tr>
          <td><strong>Merge Sort</strong></td>
          <td class="o-yellow mono">O(n log n)</td>
          <td class="tc-green">Yes</td>
          <td>${jobs.length}</td>
          <td class="tc-cyan mono">${msTime}</td>
          <td class="mono">${(+msTime/RUNS).toFixed(4)}</td>
          <td>${+msTime===best?'🏆':''}</td>
        </tr>
        <tr>
          <td><strong>Quick Sort (Lomuto)</strong></td>
          <td class="o-yellow mono">O(n log n) avg</td>
          <td class="tc-red">No</td>
          <td>${jobs.length}</td>
          <td class="tc-cyan mono">${qsTime}</td>
          <td class="mono">${(+qsTime/RUNS).toFixed(4)}</td>
          <td>${+qsTime===best?'🏆':''}</td>
        </tr>
        <tr>
          <td>Built-in Array.sort</td>
          <td class="tc-muted mono">Engine-optimised</td>
          <td class="tc-green">Yes (V8)</td>
          <td>${jobs.length}</td>
          <td class="tc-cyan mono">${biTime}</td>
          <td class="mono">${(+biTime/RUNS).toFixed(4)}</td>
          <td>${+biTime===best?'🏆':''}</td>
        </tr>
      </tbody>
    </table></div>`;
}

/* ── Binary search ── */
function runBinarySearch(state) {
  const target = parseFloat(document.getElementById('dsa-bs-salary').value);
  if (isNaN(target)) { alert('Enter a salary value.'); return; }

  // Sort first (Merge Sort)
  const sorted = state.mergeSort(state.jobsHT.all(), (a, b) => a.salary - b.salary);
  const { index, trace } = state.binarySearchLower(sorted, target, 'salary');

  document.getElementById('dsa-bs-trace').textContent = trace.join('\n');

  const results = sorted.slice(index);
  const resEl   = document.getElementById('dsa-bs-results');

  if (!results.length) {
    resEl.innerHTML = '<div class="alert alert-warn">No jobs found at or above that salary.</div>';
    return;
  }

  resEl.innerHTML = `
    <div class="alert alert-info">Found ${results.length} job(s) with salary ≥ ₹${target} LPA using binary search (O(log n) = ${Math.ceil(Math.log2(sorted.length+1))} max steps).</div>
    ${results.map(j => `
      <div class="job-card">
        <div class="jc-head">
          <div>
            <div class="jc-title">${j.title}</div>
            <div class="jc-meta">${j.company} &nbsp;·&nbsp; ₹${j.salary} LPA</div>
          </div>
          <span class="badge badge-green">₹${j.salary} LPA</span>
        </div>
      </div>`).join('')}`;
}
