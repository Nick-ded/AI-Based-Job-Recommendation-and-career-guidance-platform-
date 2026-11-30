/**
 * ui/skillGapPage.js
 * Skill Gap & Learning Path page.
 * Uses: Graph BFS (related roles), Dijkstra (learning path), skill effort weights.
 */

import { normalise }  from '../utils.js';
import { buildRing }  from './profilePage.js';

export function initSkillGapPage(state) {
  window.addEventListener('pagechange', e => {
    if (e.detail === 'skillgap') renderSkillGap(state);
  });

  // Also re-render when user clicks "Skill Gap" directly even if recommendations
  // haven't run — we still show gap vs target role.
  document.querySelector('[data-page="skillgap"]').addEventListener('click', () => {
    setTimeout(() => renderSkillGap(state), 50);
  });
}

export function renderSkillGap(state) {
  const el   = document.getElementById('gap-out');
  const role = document.getElementById('p-role').value;
  const req  = (state.ROLE_SKILLS[role] || []).map(normalise);
  const have = new Set(state.userSkills.map(normalise));

  const matched = req.filter(s =>  have.has(s));
  const gaps    = req.filter(s => !have.has(s));
  const readPct = req.length ? Math.round((matched.length / req.length) * 100) : 0;
  const color   = readPct >= 60 ? 'var(--green)' : readPct >= 35 ? 'var(--yellow)' : 'var(--red)';

  /* ── BFS from role graph ── */
  const bfsResult = state.roleGraph.bfs(role);

  /* ── DFS from role graph ── */
  const dfsResult = state.roleGraph.dfs(role);

  /* ── Dijkstra: cheapest learning path through gap skills ── */
  let dijkstraHTML = '';
  if (gaps.length >= 2) {
    const src = gaps[0];
    const dst = gaps[gaps.length - 1];
    const { path, cost } = state.skillGraph.dijkstra(src, dst);
    if (path.length > 1) {
      dijkstraHTML = `
        <div class="card">
          <div class="card-title">Dijkstra's Shortest Learning Path</div>
          <p style="margin-bottom:.8rem">
            Minimum-effort sequence from
            <strong style="color:var(--cyan)">${src.charAt(0).toUpperCase()+src.slice(1)}</strong> to
            <strong style="color:var(--cyan)">${dst.charAt(0).toUpperCase()+dst.slice(1)}</strong>.
            Total effort cost: <strong style="color:var(--yellow)">${cost}</strong>.
            Edge weights = skill learning effort (1–5).
          </p>
          <div class="path-flow">
            ${path.map((p, i) => {
              const label = p.charAt(0).toUpperCase() + p.slice(1);
              const cls   = i === 0 ? 'start' : i === path.length - 1 ? 'end' : '';
              return `<span class="path-node ${cls}">${label}</span>
                      ${i < path.length - 1 ? '<span class="path-arrow">→</span>' : ''}`;
            }).join('')}
          </div>
        </div>`;
    }
  }

  /* ── Render ── */
  el.innerHTML = `
    <div class="g2">
      <!-- Left col: gap analysis -->
      <div>
        <div class="card">
          <div class="card-title">Role Readiness — ${role}</div>
          <div style="display:flex;align-items:center;gap:1.2rem;margin-bottom:1rem">
            ${buildRing(readPct, color)}
            <div>
              <div style="font-size:.88rem;font-weight:700">${matched.length} / ${req.length} required skills matched</div>
              <div style="font-size:.78rem;color:var(--muted);margin-top:3px">${gaps.length} gap${gaps.length !== 1 ? 's' : ''} remaining</div>
            </div>
          </div>
          <div style="margin-bottom:.5rem;font-size:.78rem;color:var(--muted);font-weight:600;text-transform:uppercase;letter-spacing:.05em">Skills You Have ✓</div>
          <div style="display:flex;flex-wrap:wrap;gap:5px;margin-bottom:1rem;min-height:30px">
            ${matched.length
              ? matched.map(s => `<span class="pill have">${s.charAt(0).toUpperCase()+s.slice(1)}</span>`).join('')
              : '<span style="color:var(--muted2);font-size:.8rem">None matched yet — add skills on the Profile page.</span>'}
          </div>
        </div>

        <div class="card">
          <div class="card-title">Skill Gaps for ${role}</div>
          ${!gaps.length
            ? '<div class="alert alert-success">🎉 You already have all required skills for this role!</div>'
            : gaps.map(s => {
                const effort = state.SKILL_EFFORT[s] || 2;
                const label  = s.charAt(0).toUpperCase() + s.slice(1);
                return `<div class="gap-row">
                  <div>
                    <div style="font-weight:600;font-size:.88rem">${label}</div>
                    <div class="effort-bar">
                      ${[1,2,3,4,5].map(i => `<div class="effort-dot ${i <= effort ? 'on' : ''}"></div>`).join('')}
                      <span style="font-size:.72rem;color:var(--muted);margin-left:5px">Effort ${effort}/5</span>
                    </div>
                  </div>
                  <button class="btn btn-green btn-xs"
                    onclick="window._addSkill('${label}');setTimeout(()=>window._reRenderGap(),50)">
                    + Add to Profile
                  </button>
                </div>`;
              }).join('')
          }
        </div>
      </div>

      <!-- Right col: BFS / DFS -->
      <div>
        <div class="card">
          <div class="card-title">BFS — Related Roles from Role Graph</div>
          <p style="margin-bottom:.8rem">Level-order traversal starting from <strong>${role}</strong>. O(V+E).</p>
          <div class="bfs-timeline">
            ${bfsResult.map(({ node, level, parent }) => `
              <div class="bfs-item level-${level}">
                <div class="bfs-item-title">${node}</div>
                <div class="bfs-item-sub">
                  Level ${level}${parent ? ` &nbsp;·&nbsp; from ${parent}` : ' &nbsp;·&nbsp; source'}
                </div>
              </div>`).join('')}
          </div>
        </div>

        <div class="card">
          <div class="card-title">DFS — Reachable Roles (Stack-based)</div>
          <p style="margin-bottom:.8rem">Depth-first traversal from <strong>${role}</strong>. O(V+E).</p>
          <div style="display:flex;flex-wrap:wrap;gap:6px">
            ${dfsResult.map((n, i) =>
              `<span class="pill ${i===0?'have':'neutral'}">${i===0?'▶ ':''} ${n}</span>`
            ).join('')}
          </div>
        </div>
      </div>
    </div>

    ${dijkstraHTML}`;

  /* expose re-render for the inline button */
  window._reRenderGap = () => renderSkillGap(state);
}
