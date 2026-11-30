# Project Report — AI-Based Job Recommendation & Career Guidance Platform

| Field | Details |
|---|---|
| **Student Name** | Paayush Sharma |
| **ERP / Roll No.** | 0261dcys011 |
| **Programme** | B.Tech – Cybersecurity |
| **Course** | Data Structures & Algorithms II (CCSE0301) |
| **Faculty** | Mr. Aaditya Agnihotri |
| **Institution** | NIET Greater Noida |
| **SDG** | SDG 8 – Decent Work & Economic Growth |

---

## 1. Problem Statement

Job portals hold thousands of listings but offer no personalised guidance. A fresher cannot easily tell which jobs match their profile, which skills they are missing, or which role to aim for next. Plain keyword search is slow and returns loosely ordered results with no career direction.

**Goal:** Build a platform that reads a candidate's skills, recommends the best-matching jobs, identifies skill gaps, and suggests a minimum-effort learning path — using purpose-chosen data structures rather than black-box ML.

---

## 2. Objectives

- Implement a Hash Table for O(1) job and skill lookup.
- Build an Inverted Index (skill → job IDs) to avoid full scans during retrieval.
- Use a Trie for real-time prefix auto-suggest of skill names.
- Score user–job pairs with Jaccard and Cosine similarity and rank them using a Min-Heap (Top-K).
- Model role and skill relationships as a weighted graph; use BFS, DFS, and Dijkstra's algorithm for career guidance.
- Compare Merge Sort, Quick Sort, and Binary Search for listing retrieval.
- Support SDG 8 by linking people to suitable employment and skill growth.

---

## 3. Data Structures & Algorithms

### 3.1 Hash Table — Separate Chaining

Stores all jobs, skills, and users by ID.

```
Hash function:  h = (h * 31 + charCode) % size   (polynomial rolling hash)
Collision:      Separate chaining — each bucket is a linked list
Insert:  O(1) avg   |   Search: O(1) avg   |   Delete: O(1) avg
Worst:   O(n) — all keys hash to one bucket
Space:   O(n)
```

### 3.2 Inverted Index

Maps normalised skill → Set of job IDs. Avoids scanning all jobs for every query.

```
add(skill, jobId)        O(1)
getCandidates(skills[])  O(k)   k = total matching job IDs
remove(jobId)            O(S)   S = number of distinct skills
Space:  O(n · s)   n = jobs, s = avg skills per job
```

### 3.3 Trie (Prefix Tree)

Each node stores a character map and an `isEnd` flag. DFS from the prefix node collects all matching words.

```
insert(word)       O(L)       L = word length
search(prefix)     O(L + r)   r = results collected
Space:  O(A × L × n)   A = alphabet size
```

### 3.4 Min-Heap (size K) — Top-K Selection

Maintains the K highest-scoring jobs without sorting all n candidates.

```
_siftUp(i):   swap with parent while parent.score > child.score
_siftDown(i): swap with smaller child until heap property holds
Parent(i) = ⌊(i−1)/2⌋   LeftChild(i) = 2i+1   RightChild(i) = 2i+2

push(item):         O(log K)
Top-K from n items: O(n log K)   — faster than O(n log n) sort when K ≪ n
Space:              O(K)
```

### 3.5 Graph — Adjacency List, BFS, DFS, Dijkstra

**Role graph:** 10 role nodes, 18 undirected weighted edges (weight = transition difficulty 1–5).  
**Skill graph:** Each skill in a role is connected to every other skill; edge weight = learning effort.

```
BFS  — level-order queue traversal      O(V + E)
DFS  — iterative explicit stack         O(V + E)
Dijkstra — min-priority queue           O((V + E) log V)
```

BFS finds related roles and shortest-hop career paths.  
Dijkstra finds the minimum learning-effort path through the skill graph.

### 3.6 Merge Sort & Quick Sort

| Algorithm | Time | Space | Stable | Used For |
|---|---|---|---|---|
| Merge Sort | O(n log n) | O(n) | Yes | Sort by salary / role |
| Quick Sort (Lomuto) | O(n log n) avg | O(log n) | No | In-place sort by title |

### 3.7 Binary Search (Lower-Bound)

Operates on the Merge Sort output to find all jobs at or above a salary threshold.

```
Time: O(log n)   Space: O(1)
Compared to O(n) linear scan on the same sorted array.
```

### 3.8 Scoring — Jaccard + Cosine Similarity

Both operate on binary skill vectors (1 = skill present, 0 = absent).

```
Jaccard(A, B)   = |A ∩ B| / |A ∪ B|
Cosine(A, B)    = (A · B) / (‖A‖ × ‖B‖)
Combined Score  = 0.5 × Jaccard + 0.5 × Cosine
```

The combined score is pushed to the Min-Heap for Top-K selection.

---

## 4. System Workflow

```
User enters profile (skills + target role)
        ↓
Inverted Index → retrieve candidate jobs matching at least one skill
        ↓
Cold-start check → if no skills, fall back to role-based defaults
        ↓
Jaccard + Cosine → score each candidate
        ↓
Min-Heap (K=5) → keep Top-5 without sorting everything
        ↓
Render ranked results with match / gap breakdown
        ↓
Skill Gap module → BFS related roles, DFS all reachable roles,
                   Dijkstra minimum-effort learning path
```

---

## 5. Skill Normalisation & Cold-Start Handling

**Normalisation:** A synonym map resolves abbreviations before matching (`"py"→"python"`, `"k8s"→"kubernetes"`, `"aws"→"aws cloud"`, etc.). This handles the same skill appearing in multiple forms.

**Cold-start:** New users with no skills receive role-based defaults — the platform uses the required skills for the selected target role as the reference vector, so results remain useful even without a complete profile.

---

## 6. Complexity Summary Table

| Structure / Algorithm | Operation | Best / Avg | Worst | Space |
|---|---|---|---|---|
| Hash Table (chaining) | Insert / Search / Delete | O(1) | O(n) | O(n) |
| Inverted Index | Skill → candidate IDs | O(k) | O(n) | O(n·s) |
| Trie | Insert word | O(L) | O(L) | O(A·L·n) |
| Trie | Prefix search + collect | O(L+r) | O(L+n) | O(r) |
| Min-Heap (size K) | Push one item | O(log K) | O(log K) | O(K) |
| Min-Heap (size K) | Top-K from n items | O(n log K) | O(n log K) | O(K) |
| Graph | Add node / edge | O(1) | O(1) | O(V+E) |
| BFS | Level-order traversal | O(V+E) | O(V+E) | O(V) |
| DFS | Depth-first traversal | O(V+E) | O(V+E) | O(V) |
| Dijkstra | Shortest path | O((V+E)logV) | O((V+E)logV) | O(V) |
| Merge Sort | Sort listings | O(n log n) | O(n log n) | O(n) |
| Quick Sort (Lomuto) | In-place sort | O(n log n) | O(n²) | O(log n) |
| Binary Search | Lower-bound | O(log n) | O(log n) | O(1) |
| Linear Search | Unsorted scan | O(1) best | O(n) | O(1) |

---

## 7. Literature Review

| # | Authors & Year | Key Finding | Relevance |
|---|---|---|---|
| 1 | Ertugrul & Bitirim (2025) — *Journal of Big Data* | Systematic review of 76 papers; most work covers matching, rarely career guidance. | Supports hybrid content-based design with guidance added on top. |
| 2 | Lavi, Medentsiy & Graus (2021) — *conSultantBERT* | Siamese BERT ranked by cosine similarity beats TF-IDF baselines. | Motivates cosine similarity; this project uses simpler skill vectors. |
| 3 | Reimers & Gurevych (2019) — *Sentence-BERT* | Pre-computed vectors reduce similarity search from hours to seconds. | Motivates heap-based Top-K — same idea, simpler implementation. |
| 4 | Ong & Lim (2023) — *SkillRec* | Recommends next skills for a target role from job data. | Closest to the skill-gap and learning-path module. |
| 5 | Kumar et al. (2023) — *Frontiers in Big Data* | Fairness in recruitment recommenders; re-ranking is most common debiasing technique. | Keeps the design skill-based and transparent, no personal attributes. |

**Research gap:** Existing studies treat matching, embeddings, skill recommendation, and fairness as separate deep-learning-heavy problems. This project combines the core ideas in a single efficient, explainable DSA implementation.

---

## 8. Challenges Faced

| Challenge | How Handled |
|---|---|
| Simplicity vs speed | Mapped each operation to exactly one structure; compared complexity before choosing. |
| Inverted index consistency | On job delete, `remove(jobId)` sweeps every skill key — O(S) but infrequent. |
| Skill name variation | Synonym map normalises before matching (`"JS"→"javascript"`, `"K8s"→"kubernetes"`). |
| Cold start | Role-based default skills used as reference vector when user has no skills. |
| Dijkstra edge weights | Skill learning effort assigned manually (1–5 scale) based on typical ramp-up time. |
| Heap / index consistency | Both structures updated atomically on every insert and delete. |

---

## 9. Results

- 20 sample jobs across all 10 role categories loaded on startup.
- Trie auto-suggest fires on every keystroke; DFS trace visible in DSA Internals tab.
- Inverted Index reduces candidate set from 20 to only the relevant subset before scoring.
- Min-Heap correctly maintains Top-5 with siftUp / siftDown verified in the heap visualiser.
- Dijkstra produces valid minimum-cost learning paths across the skill graph.
- Merge Sort race: stable results, Quick Sort competitive on small n.
- Binary search completes in ≤ ⌈log₂ n⌉ steps — verified step-by-step in the trace.
- Live benchmark (5 000 runs): Hash Table and Inverted Index consistently faster than full scan.

---

## 10. Conclusion & Plan for PBL 3

**Done (75%):**  
Problem analysis, literature review, data model, all DSA implementations (Hash Table, Inverted Index, Trie, Min-Heap, Graph, Merge Sort, Quick Sort, Binary Search), Jaccard + Cosine scoring, module integration, full web interface, complexity analysis.

**Remaining for PBL 3:**
- Edge-case handling (very long skill lists, duplicate job postings).
- Refine scoring with TF-IDF weighting if time permits.
- Final bug fixes and cross-browser testing.
- Prepare final report, presentation slides, and live demonstration.

---

## 11. How to Run

1. Download or clone the repository.
2. Double-click `index.html`.
3. Opens directly in any modern browser — no server, no install, no dependencies.

```
git clone https://github.com/Nick-ded/AI-Based-Job-Recommendation-and-career-guidance-platform
cd AI-Based-Job-Recommendation-and-career-guidance-platform
# open index.html in browser
```
