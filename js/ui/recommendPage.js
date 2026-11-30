/**
 * ui/recommendPage.js
 * Recommendations page — displays Top-K results from Min-Heap.
 */

import { normalise, pct } from '../utils.js';
import { buildRing }      from './profilePage.js';

export function initRecommendPage(state) {
  window.addEventListener('pagechange', e => {
    if (e.detail === 'recommend') renderRecommendations(state);
  });
}

export function renderRecommendations(state) {
  const el = document.getElementById('rec-out');
  if (!state.lastTopK.length) {
    el.innerHTML = '<div class="empty">Fill your profile and click "Run Recommendations" first.</div>';
    return;
  }

  const name   = document.getElementById('p-name').value.trim() || 'User';
  const role   = document.getElementById('p-role').value;
  const uSet   = new Set(state.userSkills.map(normalise));
  const topK   = state.lastTopK;
  const allJobs = state.jobsHT.all();

  // How many candidates were retrieved by inverted index
  const candidateCount = state.userSkills.length
    ? state.invIdx.getCandidates(state.userSkills).length || allJobs.length
    : allJobs.filter(j => j.role === role).length || allJobs.length;

  el.innerHTML = `
    <div class="alert alert-success">
      ✅ Recommendations ready for <strong>${name}</strong> targeting <strong>${role}</strong>.
      Inverted Index retrieved <strong>${candidateCount}</strong> candidate job(s) —
      Min-Heap (K=5) selected top <strong>${topK.length}</strong>.
    </div>
    <div style="font-size:.78rem;color:var(--muted);margin-bottom:1.2rem">
      Score = 0.5 × Jaccard + 0.5 × Cosine &nbsp;|&nbsp;
      <span style="color:var(--green)">■</span> Skill you have &nbsp;|&nbsp;
      <span style="color:var(--red)">■</span> Skill gap
    </div>
    ${topK.map((j, i) => {
      const score   = Math.round(j.combined * 100);
      const jScore  = Math.round(j.jaccard  * 100);
      const cScore  = Math.round(j.cosine   * 100);
      const color   = score >= 60 ? 'var(--green)' : score >= 35 ? 'var(--yellow)' : 'var(--red)';
      const fillCls = score >= 60 ? 'fill-hi' : score >= 35 ? 'fill-mid' : 'fill-lo';
      const matched = j.skills.filter(s =>  uSet.has(normalise(s)));
      const gaps    = j.skills.filter(s => !uSet.has(normalise(s)));

      return `<div class="job-card">
        <div class="jc-head">
          <div style="flex:1">
            <div class="jc-title">#${i + 1} &nbsp; ${j.title}</div>
            <div class="jc-meta">
              🏢 ${j.company} &nbsp;·&nbsp; 🎯 ${j.role}
              &nbsp;·&nbsp; ₹${j.salary} LPA &nbsp;·&nbsp; 📍 ${j.loc || 'India'}
            </div>
            ${j.desc ? `<div class="jc-desc">${j.desc}</div>` : ''}
          </div>
          ${buildRing(score, color)}
        </div>
        <div class="score-bar"><div class="score-fill ${fillCls}" style="width:${score}%"></div></div>
        <div style="font-size:.74rem;color:var(--muted);margin-top:5px;display:flex;gap:1rem;flex-wrap:wrap">
          <span>Jaccard: <strong style="color:var(--cyan)">${jScore}%</strong></span>
          <span>Cosine: <strong style="color:var(--cyan)">${cScore}%</strong></span>
          <span>Combined: <strong style="color:var(--cyan)">${score}%</strong></span>
        </div>
        <div class="jc-pills" style="margin-top:.6rem">
          ${matched.map(s => `<span class="pill have">✓ ${s}</span>`).join('')}
          ${gaps.map(s    => `<span class="pill gap">✗ ${s}</span>`).join('')}
        </div>
        <div class="jc-foot">Job ID: ${j.id} &nbsp;·&nbsp; Posted: ${j.posted}</div>
      </div>`;
    }).join('')}`;
}

// tiny helper export
function pct(n) { return (n * 100).toFixed(1); }
