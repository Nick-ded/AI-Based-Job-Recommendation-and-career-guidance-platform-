/**
 * data/graph.js
 * Role-to-role career graph edge definitions.
 * Edge weight = estimated transition difficulty (1 = easy, 5 = hard).
 *
 * This graph is used for:
 *   BFS  → find roles adjacent/reachable from current target
 *   DFS  → explore all reachable roles
 *   Dijkstra → minimum-cost career transition path
 */

export const ROLE_EDGES = [
  // Core security progression
  ['Network Engineer',          'SOC Analyst',              2],
  ['Network Engineer',          'Security Analyst',         3],
  ['SOC Analyst',               'Security Analyst',         2],
  ['Security Analyst',          'Penetration Tester',       3],
  ['SOC Analyst',               'Penetration Tester',       4],
  ['Security Analyst',          'Cloud Security Engineer',  3],
  ['Penetration Tester',        'Cloud Security Engineer',  4],
  // Cloud / DevOps
  ['Cloud Security Engineer',   'DevSecOps Engineer',       2],
  ['Backend Developer',         'DevSecOps Engineer',       3],
  ['Full Stack Developer',      'DevSecOps Engineer',       3],
  ['Backend Developer',         'Full Stack Developer',     1],
  // Data / AI
  ['Data Scientist',            'ML Engineer',              1],
  ['ML Engineer',               'Data Scientist',           1],
  ['ML Engineer',               'Backend Developer',        2],
  ['Backend Developer',         'ML Engineer',              3],
  // Cross paths
  ['Cloud Security Engineer',   'ML Engineer',              4],
  ['Full Stack Developer',      'Backend Developer',        1],
  ['SOC Analyst',               'Cloud Security Engineer',  4],
];
