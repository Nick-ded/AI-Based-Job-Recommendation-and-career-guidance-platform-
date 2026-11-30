# AI-Based Job Recommendation & Career Guidance Platform

> **B.Tech Cybersecurity — PBL Project (DSA II)**
> Student: Paayush Sharma | ERP: 0261dcys011 | NIET Greater Noida

A fully functional web platform that recommends jobs to a candidate based on their skills and guides them toward a target career role — built entirely with hand-implemented Data Structures and Algorithms in vanilla JavaScript.

**Live Demo:** Open `index.html` directly in any browser — no server or install required.

---

## Features

| Page | What it does |
|---|---|
| 👤 Profile | Enter skills with Trie-powered live prefix auto-suggest |
| 💼 Jobs | Post / delete / search / sort 20+ job listings |
| 🎯 Recommendations | Top-5 jobs scored with Jaccard + Cosine via Min-Heap |
| 🗺️ Skill Gap | BFS related roles · DFS exploration · Dijkstra learning path |
| ⚙️ DSA Internals | Step-by-step visualisations for every structure |
| 📊 Complexity | Full O-notation table + live 5 000-run benchmark |

---

## DSA Structures Implemented

| Structure | File | Used For |
|---|---|---|
| Hash Table (chaining) | `js/dsa/HashTable.js` | O(1) job/skill lookup |
| Inverted Index | `js/dsa/InvertedIndex.js` | skill → candidate jobs |
| Trie | `js/dsa/Trie.js` | prefix auto-suggest O(L) |
| Min-Heap (size K) | `js/dsa/MinHeap.js` | Top-K in O(n log K) |
| Graph (adj. list) | `js/dsa/Graph.js` | BFS · DFS · Dijkstra |
| Merge Sort | `js/dsa/Sorting.js` | stable sort by salary |
| Quick Sort (Lomuto) | `js/dsa/Sorting.js` | in-place sort by title |
| Binary Search | `js/dsa/Search.js` | O(log n) salary filter |
| Jaccard + Cosine | `js/dsa/Scoring.js` | user-job similarity |

---

## Project Structure

```
index.html          ← single-file runnable app (all CSS + JS bundled)
css/style.css       ← full stylesheet
data/
  skills.js         ← skill library, role→skills map, effort weights
  jobs.js           ← 20 sample jobs across 10 role categories
  graph.js          ← role graph edge definitions
js/
  utils.js          ← normalise(), synonyms, helpers
  app.js            ← entry point (ES module version)
  dsa/              ← 7 standalone DSA modules
  ui/               ← 6 page UI modules
```

> **Note:** `index.html` is the standalone version. The `js/` and `css/` folders are the modular source — they require a local HTTP server (`python -m http.server 3000`).

---

## How to Run

Just double-click `index.html`. That's it.

---

## SDG Alignment

**SDG 8 — Decent Work & Economic Growth:** Helps job seekers, especially fresh graduates, find suitable employment and plan the skills needed for their target role.

---

## Complexity Summary

| Operation | Complexity |
|---|---|
| Hash Table insert/search/delete | O(1) avg |
| Inverted Index retrieval | O(k) |
| Trie prefix search | O(L + r) |
| Min-Heap Top-K | O(n log K) |
| BFS / DFS | O(V + E) |
| Dijkstra | O((V+E) log V) |
| Merge Sort / Quick Sort | O(n log n) |
| Binary Search | O(log n) |
