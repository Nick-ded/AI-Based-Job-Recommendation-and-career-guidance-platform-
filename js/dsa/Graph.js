/**
 * Graph.js
 * Weighted directed graph using adjacency lists.
 * Used for:
 *   - Role-to-role career graph   (undirected, weighted)
 *   - Skill dependency graph      (directed, weighted)
 *
 * Complexity:
 *   addEdge       → O(1)
 *   BFS           → O(V + E)
 *   DFS           → O(V + E)
 *   Dijkstra      → O((V + E) log V)   with priority queue
 *   Space         → O(V + E)
 */

export class Graph {
  constructor() {
    this.adj = Object.create(null);   // node → [{to, weight}]
  }

  addNode(n) {
    if (!this.adj[n]) this.adj[n] = [];
  }

  /** Directed weighted edge */
  addEdge(from, to, weight = 1) {
    this.addNode(from);
    this.addNode(to);
    // Avoid duplicate edges
    if (!this.adj[from].find(e => e.to === to)) {
      this.adj[from].push({ to, weight });
    }
  }

  /** Undirected weighted edge (adds both directions) */
  addUndirected(a, b, weight = 1) {
    this.addEdge(a, b, weight);
    this.addEdge(b, a, weight);
  }

  /**
   * BFS — level-order traversal from start.
   * Returns array of { node, level, parent }.
   */
  bfs(start) {
    if (!this.adj[start]) return [];
    const visited = new Set([start]);
    const queue   = [{ node: start, level: 0, parent: null }];
    const result  = [];
    while (queue.length) {
      const { node, level, parent } = queue.shift();
      result.push({ node, level, parent });
      for (const { to } of (this.adj[node] || [])) {
        if (!visited.has(to)) {
          visited.add(to);
          queue.push({ node: to, level: level + 1, parent: node });
        }
      }
    }
    return result;
  }

  /**
   * DFS — iterative using explicit stack.
   * Returns array of visited node names in visit order.
   */
  dfs(start) {
    if (!this.adj[start]) return [];
    const visited = new Set();
    const stack   = [start];
    const result  = [];
    while (stack.length) {
      const node = stack.pop();
      if (visited.has(node)) continue;
      visited.add(node);
      result.push(node);
      // push neighbours in reverse so left-first traversal
      const neighbours = [...(this.adj[node] || [])].reverse();
      for (const { to } of neighbours) {
        if (!visited.has(to)) stack.push(to);
      }
    }
    return result;
  }

  /**
   * Dijkstra's shortest path — returns { path, cost, distances }.
   * Uses a simple array-based min-priority queue (fine for small graphs).
   */
  dijkstra(start, end) {
    const dist  = Object.create(null);
    const prev  = Object.create(null);
    const vis   = new Set();

    // Initialise distances
    for (const n of Object.keys(this.adj)) dist[n] = Infinity;
    dist[start] = 0;

    const pq = [{ node: start, d: 0 }];

    while (pq.length) {
      // Extract minimum
      pq.sort((a, b) => a.d - b.d);
      const { node } = pq.shift();

      if (vis.has(node)) continue;
      vis.add(node);
      if (node === end) break;

      for (const { to, weight } of (this.adj[node] || [])) {
        const nd = dist[node] + weight;
        if (nd < dist[to]) {
          dist[to]  = nd;
          prev[to]  = node;
          pq.push({ node: to, d: nd });
        }
      }
    }

    // Reconstruct path
    const path = [];
    let cur = end;
    while (cur) {
      path.unshift(cur);
      cur = prev[cur];
    }

    const valid = path.length > 0 && path[0] === start;
    return {
      path      : valid ? path : [],
      cost      : valid ? dist[end] : Infinity,
      distances : dist,
    };
  }

  nodes()      { return Object.keys(this.adj); }
  nodeCount()  { return Object.keys(this.adj).length; }
  edgeCount()  { let c = 0; for (const n in this.adj) c += this.adj[n].length; return c; }

  /** Adjacency list as plain object — for display */
  adjacencyList() {
    const out = {};
    for (const n in this.adj)
      out[n] = this.adj[n].map(e => `${e.to}(${e.weight})`);
    return out;
  }
}
