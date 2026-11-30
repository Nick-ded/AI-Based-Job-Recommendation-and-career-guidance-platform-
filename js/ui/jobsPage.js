/**
 * ui/jobsPage.js
 * Jobs page — post, delete, search, sort job listings.
 * Uses Hash Table (store/delete), Inverted Index (index skills),
 * Merge Sort (salary), Quick Sort (title).
 */

import { normalise, makeJobId } from '../utils.js';

export function initJobsPage(state) {
  document.getElementById('j-post-btn').addEventListener('click', () => postJob(state));
  document.getElementById('j-search').addEventListener('input', e => filterJobs(state, e.target.value));
  document.getElementById('j-sort').addEventListener('change', e => sortAndRender(state, e.target.value));

  window.addEventListener('pagechange', e => {
    if (e.detail === 'jobs') renderJobsList(state, state.jobsHT.all());
  });

  renderJobsList(state, state.jobsHT.all());
  renderHtStats(state);
}

function postJob(state) {
  const title   = document.getElementById('j-title').value.trim();
  const company = document.getElementById('j-company').value.trim();
  const role    = document.getElementById('j-role').value;
  const salary  = parseFloat(document.getElementById('j-salary').value) || 0;
  const loc     = document.getElementById('j-loc').value.trim() || 'India';
  const rawSk   = document.getElementById('j-skills').value;
  const desc    = document.getElementById('j-desc').value.trim();

  if (!title || !company) { alert('Title and Company are required.'); return; }

  const skills = rawSk.split(',').map(s => s.trim()).filter(Boolean);
  const id     = makeJobId(state.jobCounter++);
  const job    = { id, title, company, role, salary, loc, skills, desc, posted: new Date().toLocaleDateString('en-IN') };

  state.jobsHT.set(id, job);
  for (const sk of skills) {
    state.invIdx.add(sk, id);
    state.trie.insert(sk);
  }

  ['j-title','j-company','j-salary','j-loc','j-skills','j-desc'].forEach(x => {
    document.getElementById(x).value = '';
  });

  renderJobsList(state, state.jobsHT.all());
  renderHtStats(state);
}

window._deleteJob = function(id) {
  const state = window._appState;
  state.jobsHT.delete(id);
  state.invIdx.remove(id);
  renderJobsList(state, state.jobsHT.all());
  renderHtStats(state);
};

export function renderJobsList(state, jobs) {
  const el = document.getElementById('j-list');
  document.getElementById('j-count').textContent = state.jobsHT.count;
  renderHtStats(state);

  if (!jobs.length) {
    el.innerHTML = '<div class="empty">No jobs found.</div>';
    return;
  }

  el.innerHTML = jobs.map(j => `
    <div class="job-card">
      <div class="jc-head">
        <div>
          <div class="jc-title">${j.title}</div>
          <div class="jc-meta">
            🏢 ${j.company} &nbsp;·&nbsp; 🎯 ${j.role}
            &nbsp;·&nbsp; ₹${j.salary} LPA &nbsp;·&nbsp; 📍 ${j.loc}
          </div>
          ${j.desc ? `<div class="jc-desc">${j.desc}</div>` : ''}
        </div>
        <div style="display:flex;flex-direction:column;align-items:flex-end;gap:6px;flex-shrink:0">
          <span class="badge badge-cyan mono">${j.id}</span>
          <button class="btn btn-red btn-xs" onclick="_deleteJob('${j.id}')">Delete</button>
        </div>
      </div>
      <div class="jc-pills">${j.skills.map(s => `<span class="pill">${s}</span>`).join('')}</div>
      <div class="jc-foot">Posted: ${j.posted}</div>
    </div>`).join('');
}

function filterJobs(state, q) {
  const lq = q.toLowerCase();
  const filtered = state.jobsHT.all().filter(j =>
    j.title.toLowerCase().includes(lq) ||
    j.company.toLowerCase().includes(lq) ||
    j.role.toLowerCase().includes(lq)
  );
  renderJobsList(state, filtered);
}

function sortAndRender(state, mode) {
  let jobs = state.jobsHT.all();
  if (mode === 'salary-desc') {
    jobs = state.mergeSort([...jobs], (a, b) => b.salary - a.salary);
  } else if (mode === 'salary-asc') {
    jobs = state.mergeSort([...jobs], (a, b) => a.salary - b.salary);
  } else if (mode === 'title') {
    const arr = [...jobs];
    state.quickSort(arr, 0, arr.length - 1, (a, b) => a.title.localeCompare(b.title));
    jobs = arr;
  } else if (mode === 'role') {
    jobs = state.mergeSort([...jobs], (a, b) => a.role.localeCompare(b.role));
  }
  renderJobsList(state, jobs);
}

function renderHtStats(state) {
  document.getElementById('j-ht-count').textContent  = state.jobsHT.count;
  document.getElementById('j-ht-load').textContent   = state.jobsHT.loadFactor();
  document.getElementById('j-ii-keys').textContent   = state.invIdx.keyCount();
  document.getElementById('j-trie-size').textContent = state.trie.size;
}
