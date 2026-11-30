/**
 * ui/profilePage.js
 * Profile page — skill input with Trie auto-suggest, role readiness ring.
 */

import { normalise } from '../utils.js';

export function initProfilePage(state, runAll) {
  const skillInput = document.getElementById('p-skill-input');
  const acBox      = document.getElementById('p-ac-box');
  const tagsWrap   = document.getElementById('p-skill-tags');
  const roleSelect = document.getElementById('p-role');

  /* ── Trie autocomplete ── */
  skillInput.addEventListener('input', () => {
    const val = skillInput.value.trim();
    if (!val) { acBox.style.display = 'none'; return; }

    const results = state.trie.search(val, 10)
      .filter(s => !state.userSkills.map(normalise).includes(normalise(s)));

    if (!results.length) { acBox.style.display = 'none'; return; }

    acBox.innerHTML = results.map(s => {
      const lv  = val.toLowerCase();
      const ls  = s.toLowerCase();
      const idx = ls.indexOf(lv);
      let   hi  = s;
      if (idx >= 0) {
        hi = s.slice(0, idx)
          + `<span class="ac-match">${s.slice(idx, idx + val.length)}</span>`
          + s.slice(idx + val.length);
      }
      return `<div class="ac-item" data-skill="${s}">🔹 ${hi}</div>`;
    }).join('');

    acBox.querySelectorAll('.ac-item').forEach(item => {
      item.addEventListener('click', () => {
        addSkill(item.dataset.skill, state, tagsWrap);
        skillInput.value = '';
        acBox.style.display = 'none';
      });
    });
    acBox.style.display = 'block';
  });

  skillInput.addEventListener('keydown', e => {
    if (e.key === 'Enter') {
      e.preventDefault();
      const v = skillInput.value.trim();
      if (v) { addSkill(v, state, tagsWrap); skillInput.value = ''; acBox.style.display = 'none'; }
    }
    if (e.key === 'Escape') acBox.style.display = 'none';
  });

  document.addEventListener('click', e => {
    if (!e.target.closest('#p-skill-ac-wrap')) acBox.style.display = 'none';
  });

  /* ── Add button ── */
  document.getElementById('p-add-skill-btn').addEventListener('click', () => {
    const v = skillInput.value.trim();
    if (v) { addSkill(v, state, tagsWrap); skillInput.value = ''; acBox.style.display = 'none'; }
  });

  /* ── Role change → update suggested skills ── */
  roleSelect.addEventListener('change', () => updateRoleSuggestions(state));
  updateRoleSuggestions(state);

  /* ── Run button ── */
  document.getElementById('p-run-btn').addEventListener('click', runAll);

  /* ── Profile preview on any input ── */
  ['p-name','p-edu','p-exp','p-role'].forEach(id => {
    document.getElementById(id).addEventListener('input', () => updateProfilePreview(state));
    document.getElementById(id).addEventListener('change', () => updateProfilePreview(state));
  });
  updateProfilePreview(state);
}

/* ── Add a skill to state and re-render ── */
function addSkill(s, state, tagsWrap) {
  if (!s) return;
  if (state.userSkills.map(normalise).includes(normalise(s))) return;
  state.userSkills.push(s);
  state.trie.insert(s);
  renderTags(state, tagsWrap);
  updateProfilePreview(state);
}

/* ── Expose remove for inline onclick ── */
window._removeSkill = function(s) {
  const state = window._appState;
  state.userSkills = state.userSkills.filter(x => x !== s);
  renderTags(state, document.getElementById('p-skill-tags'));
  updateProfilePreview(state);
};

function renderTags(state, wrap) {
  if (!state.userSkills.length) {
    wrap.innerHTML = '<span style="color:var(--muted2);font-size:.78rem">No skills added yet. Type above or click a suggestion.</span>';
    return;
  }
  wrap.innerHTML = state.userSkills.map(s =>
    `<span class="tag">${s}<span class="rm" onclick="_removeSkill('${s.replace(/'/g,"\\'")}')">✕</span></span>`
  ).join('');
}

function updateRoleSuggestions(state) {
  const role   = document.getElementById('p-role').value;
  const skills = state.ROLE_SKILLS[role] || [];
  const wrap   = document.getElementById('p-role-suggestions');
  wrap.innerHTML = skills.map(s =>
    `<span class="pill role" onclick="(function(){window._appState.userSkills.includes('${s}')||window._addSkill('${s}')})()">+ ${s}</span>`
  ).join('');
}

window._addSkill = function(s) {
  const state = window._appState;
  if (!state.userSkills.map(normalise).includes(normalise(s))) {
    state.userSkills.push(s);
    state.trie.insert(s);
    renderTags(state, document.getElementById('p-skill-tags'));
    updateProfilePreview(state);
  }
};

function updateProfilePreview(state) {
  // Store on window so inline onclick handlers can reach it
  window._appState = state;

  const name = document.getElementById('p-name').value || 'User';
  const role = document.getElementById('p-role').value;
  const req  = (state.ROLE_SKILLS[role] || []).map(normalise);
  const have = state.userSkills.map(normalise);
  const matched = req.filter(s => have.includes(s)).length;
  const pct  = req.length ? Math.round((matched / req.length) * 100) : 0;
  const color = pct >= 60 ? 'var(--green)' : pct >= 35 ? 'var(--yellow)' : 'var(--red)';

  document.getElementById('p-preview').innerHTML = `
    <div style="display:flex;align-items:center;gap:1.2rem;flex-wrap:wrap">
      ${buildRing(pct, color)}
      <div>
        <div style="font-weight:700;font-size:1rem">${name}</div>
        <div style="font-size:.8rem;color:var(--muted);margin-top:2px">
          ${document.getElementById('p-edu').value} &nbsp;·&nbsp;
          ${document.getElementById('p-exp').options[document.getElementById('p-exp').selectedIndex].text}
        </div>
        <div style="margin-top:.5rem;display:flex;gap:5px;flex-wrap:wrap">
          <span class="badge badge-purple">🎯 ${role}</span>
          <span class="badge badge-blue">${state.userSkills.length} skills added</span>
          <span class="badge badge-${pct>=60?'green':pct>=35?'yellow':'red'}">${pct}% role readiness</span>
        </div>
        <div style="font-size:.75rem;color:var(--muted);margin-top:.4rem">
          ${matched} of ${req.length} required skills matched
        </div>
      </div>
    </div>`;
}

export function buildRing(pct, color) {
  const r      = 26;
  const circ   = 2 * Math.PI * r;
  const offset = circ - (pct / 100) * circ;
  return `<div class="ring-wrap">
    <svg width="64" height="64" viewBox="0 0 64 64">
      <circle class="ring-bg" cx="32" cy="32" r="${r}"/>
      <circle class="ring-fg" cx="32" cy="32" r="${r}"
        stroke="${color}" stroke-dasharray="${circ.toFixed(2)}" stroke-dashoffset="${offset.toFixed(2)}"/>
    </svg>
    <div class="ring-label">${pct}%</div>
  </div>`;
}
