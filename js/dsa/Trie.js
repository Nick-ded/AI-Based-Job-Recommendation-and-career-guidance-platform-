/**
 * Trie.js
 * Prefix tree for skill auto-suggestion.
 *
 * Complexity:
 *   insert(word)       → O(L)       L = word length
 *   search(prefix)     → O(L + r)   r = number of results collected
 *   Space              → O(A × L × n)  A = alphabet size (26+)
 *
 * Each TrieNode holds:
 *   ch   — map of char → child TrieNode
 *   isEnd — marks a complete word
 *   original — stores original casing for display
 */

export class TrieNode {
  constructor() {
    this.ch       = Object.create(null);
    this.isEnd    = false;
    this.original = '';   // stores display form
  }
}

export class Trie {
  constructor() {
    this.root = new TrieNode();
    this.size = 0;
  }

  /** Insert a word (stored lowercase, original form saved at end node) */
  insert(word) {
    if (!word) return;
    let node = this.root;
    const lw = word.toLowerCase();
    for (const c of lw) {
      if (!node.ch[c]) node.ch[c] = new TrieNode();
      node = node.ch[c];
    }
    if (!node.isEnd) {
      node.isEnd    = true;
      node.original = word;   // preserve original casing
      this.size++;
    }
  }

  /**
   * Return up to `limit` words matching the prefix.
   * Optional `trace` array collects step-by-step log strings.
   */
  search(prefix, limit = 10, trace = null) {
    let node = this.root;
    const lp = prefix.toLowerCase();

    for (let i = 0; i < lp.length; i++) {
      const c = lp[i];
      if (trace) trace.push(`[${i + 1}] char='${c}' → ${node.ch[c] ? 'found node' : 'NOT FOUND — no results'}`);
      if (!node.ch[c]) return [];
      node = node.ch[c];
    }

    if (trace) trace.push(`Prefix node reached. Running DFS to collect words...`);
    const results = [];
    this._dfs(node, results, limit, trace);
    return results;
  }

  /** DFS collect all complete words from a node */
  _dfs(node, results, limit, trace) {
    if (results.length >= limit) return;
    if (node.isEnd) {
      if (trace) trace.push(`  → collected: "${node.original}"`);
      results.push(node.original);
    }
    for (const [, child] of Object.entries(node.ch)) {
      this._dfs(child, results, limit, trace);
    }
  }
}
