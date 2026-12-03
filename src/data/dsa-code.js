// Pseudocode for DSA lessons, keyed by lesson id.
//   lines: the pseudocode, one string per line (indent with spaces)
//   hl:    for each scene, the 1-based line numbers to highlight
//   examples: optional real-world uses shown under the code
// Attached to lessons in data/index.js; the right panel shows it in place of
// the scene flow whenever a lesson has code.

export default {
  'dsa-bigo': {
    lines: [
      'first(a):                     // O(1)',
      '    return a[0]',
      '',
      'total(a):                     // O(n)',
      '    sum = 0',
      '    for each x in a: sum += x',
      '    return sum',
      '',
      'pairs(a):                     // O(n²)',
      '    for each x in a:',
      '        for each y in a: check(x, y)',
      '',
      'search(sorted, x):            // O(log n)',
      '    repeat: look at the middle, keep one half',
    ],
    hl: [[4, 5, 6, 7], [5, 6], [9, 10, 11], [9, 10, 11], [1, 4, 9, 13]],
    examples: ['A web page that loops over every order is O(n): twice the orders, twice the work.', 'Comparing every user with every other user (O(n²)) is why "people you may know" needs smarter indexes.'],
  },
  'dsa-recursion': {
    lines: ['fact(n):', '    if n == 0:            // base case', '        return 1', '    return n * fact(n - 1)  // smaller problem', '', 'mergeSort(a):            // T(n) = 2T(n/2) + n', '    split a into L and R', '    sort L and R recursively', '    merge them'],
    hl: [[2, 3], [1, 4], [3, 4], [6, 7, 8, 9], [4]],
    examples: ['Walking a folder tree: each folder lists its own sub-folders.', 'Parsing nested JSON or HTML.'],
  },
  'dsa-numbers': {
    lines: ['gcd(a, b):', '    while b != 0: (a, b) = (b, a mod b)', '    return a', '', 'sieve(n):', '    mark all 2..n as prime', '    for p from 2 while p*p <= n:', '        if prime[p]: cross out p*p, p*p+p, ...', '', 'power(a, b, m):          // a^b mod m', '    result = 1', '    while b > 0:', '        if b is odd: result = result * a mod m', '        a = a * a mod m;  b = b / 2', '', 'nCr = n! / (r! (n-r)!)'],
    hl: [[1, 2, 3], [5, 6, 7, 8], [10, 13, 14], [10, 11, 12, 13, 14], [16]],
    examples: ['Modular arithmetic keeps hash values and checksums in range.', 'Fast power is the core of RSA encryption.'],
  },
  'dsa-bits': {
    lines: ['flags = 0b1011           // 4 yes/no values in one number', 'isSet(x, k)  = (x >> k) & 1', 'set(x, k)    = x | (1 << k)', 'clear(x, k)  = x & ~(1 << k)', 'isPow2(x)    = x > 0 and (x & (x - 1)) == 0', 'single(a):              // every value appears twice but one', '    r = 0', '    for each x in a: r = r XOR x', '    return r'],
    hl: [[1, 2], [3, 4], [5], [6, 7, 8, 9]],
    examples: ['Unix file permissions (rwx) are bit masks.', 'Feature flags packed into one integer.'],
  },
  'dsa-arrays': {
    lines: ['get(i):          return data[i]             // O(1)', 'insertAt(i, x):', '    shift data[i..len-1] one step right      // O(n)', '    data[i] = x', 'append(x):', '    if len == cap: grow()', '    data[len] = x;  len += 1', 'grow():', '    new = array of size cap * 2;  copy data → new', '', 'cell(r, c) = data[r * cols + c]          // row-major'],
    hl: [[1], [2, 3, 4], [5, 6], [8, 9], [11]],
    examples: ['Python lists, Java ArrayList and JavaScript arrays all double when full.', 'Images are 2-D arrays of pixels stored row by row.'],
  },
  'dsa-prefix': {
    lines: ['P[0] = 0', 'for i in 1..n: P[i] = P[i-1] + a[i]', 'rangeSum(l, r) = P[r] - P[l-1]            // O(1)', '', 'addToRange(l, r, v):  D[l] += v;  D[r+1] -= v', '', 'kadane(a):', '    best = cur = a[0]', '    for x in a[1..]:', '        cur  = max(x, cur + x)', '        best = max(best, cur)'],
    hl: [[1, 2], [3], [5], [7, 8, 9, 10, 11]],
    examples: ['Sales dashboards answer "total between two dates" with prefix sums.', 'Kadane finds the best run of daily profits.'],
  },
  'dsa-strings': {
    lines: ['"é" may be 2 bytes in UTF-8, but it is 1 character', '', 'sb = StringBuilder()     // strings are immutable', 'for part in parts: sb.append(part)', '', 'isPalindrome(s):', '    l = 0;  r = len(s) - 1', '    while l < r:', '        if s[l] != s[r]: return false', '        l += 1;  r -= 1', '    return true', '', 'isAnagram(a, b) = counts(a) == counts(b)'],
    hl: [[1], [3, 4], [6, 7, 8, 9, 10, 11], [13]],
    examples: ['Building a CSV row with a builder instead of + in a loop.', 'Username checks must count characters, not bytes.'],
  },
  'dsa-pattern': {
    lines: ['naive: try every start, compare up to m chars      // O(n·m)', '', 'buildLPS(p):   lps[i] = longest proper prefix of p[0..i] that is also a suffix', 'kmp(t, p):', '    j = 0', '    for each c in t:', '        while j > 0 and c != p[j]: j = lps[j-1]    // no backtracking in t', '        if c == p[j]: j += 1', '        if j == len(p): report match;  j = lps[j-1]', '', 'rabinKarp: compare rolling hash of each window, then confirm', 'Z[i] = length of longest substring at i that matches a prefix'],
    hl: [[1], [3], [4, 5, 6, 7, 8, 9], [11], [12]],
    examples: ['Ctrl+F in an editor.', 'Plagiarism checkers use rolling hashes to compare many windows fast.'],
  },
  'dsa-linked': {
    lines: ['node = { value, next }', 'walk(head):', '    n = head', '    while n != null: visit(n);  n = n.next', 'insertAfter(a, x):', '    x.next = a.next', '    a.next = x                               // O(1), no shifting', 'doubly: node = { value, prev, next }', 'circular: tail.next = head'],
    hl: [[1, 2, 3, 4], [5, 6, 7], [8], [9]],
    examples: ['Browser back/forward history is a doubly linked list.', 'A music playlist on repeat is circular.'],
  },
  'dsa-fastslow': {
    lines: ['slow = head;  fast = head', 'while fast and fast.next:', '    slow = slow.next          // +1', '    fast = fast.next.next     // +2', '    if slow == fast: return "cycle"', 'return "no cycle"', '', 'middle: when fast reaches the end, slow is at the middle'],
    hl: [[1, 3], [2, 4], [5, 6], [8]],
    examples: ['Detecting a loop in a chain of redirects.', 'Finding the middle of a list for merge sort.'],
  },
  'dsa-stacks': {
    lines: ['push(x): items.append(x)', 'pop():   return items.removeLast()', '', 'balanced(s):', '    for c in s:', '        if c opens: push(c)', '        else if stack empty or pop() does not match c: return false', '    return stack is empty', '', 'evalRPN: number → push;  operator → pop 2, push result', '', 'nextGreater(a):  keep a decreasing stack; pop while a[i] > top'],
    hl: [[1, 2], [4, 5, 6, 7, 8], [10], [12]],
    examples: ['Undo in an editor.', 'The call stack in every program.', 'Code editors highlighting unmatched brackets.'],
  },
  'dsa-queues': {
    lines: ['enqueue(x): tail = (tail + 1) mod n;  buf[tail] = x', 'dequeue():  x = buf[head];  head = (head + 1) mod n', '            return x', '', 'ring buffer: fixed array, head and tail wrap around', '', 'deque: pushFront, pushBack, popFront, popBack   // all O(1)'],
    hl: [[1], [2, 3], [5, 1, 2], [7]],
    examples: ['Print queues and support-ticket queues.', 'Audio buffers in music apps are ring buffers.', 'Sliding-window maximum uses a deque.'],
  },
  'dsa-hashtables': {
    lines: ['put(key, value):', '    h = hash(key)', '    i = h mod m                    // pick a bucket', '    for (k, v) in buckets[i]:', '        if k == key: replace v;  return', '    buckets[i].append((key, value))   // chaining', '    n += 1', '    if n / m > 0.75: resize(2 * m)', '', 'get(key):', '    i = hash(key) mod m', '    return value of key in buckets[i], or none'],
    hl: [[1, 2], [3, 11], [4, 5, 6], [7, 8]],
    examples: ['Database indexes for exact lookups (hash indexes).', 'Caches such as Redis map a key to a value in O(1) on average.', 'Python dict, Java HashMap and JavaScript Map are hash tables.'],
  },
  'dsa-maps': {
    lines: ['twoSum(a, target):', '    seen = map()', '    for i, x in a:', '        if target - x in seen: return (seen[target - x], i)', '        seen[x] = i', 'count(words):  freq[w] = freq.get(w, 0) + 1', 'group(words):  groups[sorted(w)].append(w)', 'dedupe(a):     return set(a)'],
    hl: [[1, 2, 3, 4, 5], [6], [7], [8]],
    examples: ['Counting page views per URL.', 'Grouping orders by customer id.', 'Removing duplicate emails from a mailing list.'],
  },
  'dsa-bintrees': {
    lines: ['preorder(n):  if n: visit(n); preorder(n.left); preorder(n.right)', 'inorder(n):   if n: inorder(n.left); visit(n); inorder(n.right)', 'postorder(n): if n: postorder(n.left); postorder(n.right); visit(n)', 'levelOrder(root):', '    q = queue(root)', '    while q: n = q.pop();  visit(n);  q.push(n.left, n.right)', 'lca(n, a, b):', '    if n is null or n is a or n is b: return n', '    L = lca(n.left, a, b);  R = lca(n.right, a, b)', '    return n if L and R else (L or R)'],
    hl: [[1], [2], [3], [4, 5, 6], [7, 8, 9, 10]],
    examples: ['Folder sizes are a post-order walk.', 'Org charts: the lowest common manager of two people.'],
  },
  'dsa-bst': {
    lines: ['search(n, key):', '    while n:', '        if key == n.key: return n', '        if key < n.key:  n = n.left', '        else:            n = n.right', '    return none', '', 'insert works the same way and adds a leaf', 'sorted inserts → a tall chain → O(n)'],
    hl: [[1, 2], [4], [5], [3], [9]],
    examples: ['Java TreeMap and C++ std::map are balanced BSTs.', 'Ordered leaderboards that need "next higher score".'],
  },
  'dsa-balanced': {
    lines: ['insert(key) like a BST', 'walk back up, updating heights', 'if |height(L) - height(R)| > 1:', '    rotate (left, right, or double)', '', 'AVL: strict balance, faster lookups', 'Red-Black: looser balance, fewer rotations on writes', 'B-tree: many keys per node = one disk page'],
    hl: [[1, 2, 3], [3, 4], [6, 7], [8]],
    examples: ['Database indexes in PostgreSQL and MySQL are B-trees.', 'Linux schedulers and Java TreeMap use red-black trees.'],
  },
  'dsa-heaps': {
    lines: ['children of i: 2i+1, 2i+2;  parent: (i-1)/2', 'push(x):', '    a.append(x);  siftUp(last)          // O(log n)', 'pop():', '    top = a[0];  a[0] = a.removeLast();  siftDown(0)', '    return top', 'topK(stream, k): keep a min-heap of size k', 'median: max-heap for the low half, min-heap for the high half'],
    hl: [[1], [2, 3], [4, 5, 6], [7], [8]],
    examples: ['Ride apps pick the nearest driver with a priority queue.', 'Schedulers run the most urgent job next.'],
  },
  'dsa-tries': {
    lines: ['insert(word):', '    n = root', '    for c in word: n = n.child[c] or new node', '    n.isWord = true', 'startsWith(prefix):', '    walk the prefix; collect every word below that node', '', 'XOR trie: store numbers bit by bit to find max XOR pairs'],
    hl: [[5, 6], [1, 2, 3, 4], [6], [8]],
    examples: ['Search-box autocomplete.', 'Phone contact lookup as you type.', 'IP routing tables (longest prefix match).'],
  },
  'dsa-range': {
    lines: ['build(node, l, r):      // O(n)', '    if l == r: tree[node] = a[l];  return', '    build children;  tree[node] = left + right', 'query(node, l, r, ql, qr):', '    if no overlap: return 0', '    if fully inside: return tree[node]', '    return query(left) + query(right)', 'update(i, x): change the leaf, fix parents      // O(log n)', 'fenwick: i += i & -i  (update),  i -= i & -i  (query)'],
    hl: [[1, 2, 3], [4, 5, 6, 7], [8], [9]],
    examples: ['Live sales totals per time range while orders keep arriving.', 'Game leaderboards with rank queries.'],
  },
  'dsa-graph-basics': {
    lines: ['adj[u] = list of neighbours of u', 'bfs(start):', '    q = queue(start);  visited = {start}', '    while q: u = q.pop()', '        for v in adj[u] if v not in visited: visited.add(v); q.push(v)', 'dfs(u):', '    visited.add(u)', '    for v in adj[u] if v not in visited: dfs(v)'],
    hl: [[1], [2, 3, 4, 5], [6, 7, 8], [3, 7]],
    examples: ['BFS: fewest hops between two people on a social network.', 'DFS: finding every page reachable from a site\'s home page.'],
  },
  'dsa-topo': {
    lines: ['for each edge u → v: indeg[v] += 1', 'q = all nodes with indeg 0', 'while q:', '    u = q.pop();  order.append(u)', '    for v in adj[u]: indeg[v] -= 1;  if indeg[v] == 0: q.push(v)', 'if len(order) < number of nodes: cycle!'],
    hl: [[1], [2], [3, 4, 5], [6]],
    examples: ['Build tools (Make, Gradle) order tasks this way.', 'Course prerequisites in a degree planner.'],
  },
  'dsa-shortest': {
    lines: ['dijkstra(src):', '    dist[*] = ∞;  dist[src] = 0;  heap = [(0, src)]', '    while heap: (d, u) = pop()', '        for (v, w) in adj[u]:', '            if d + w < dist[v]: dist[v] = d + w;  push((dist[v], v))', 'bellmanFord: relax every edge V-1 times (handles negative edges)', 'floydWarshall: for k, i, j: d[i][j] = min(d[i][j], d[i][k] + d[k][j])', '0-1 BFS: deque; weight 0 → front, weight 1 → back'],
    hl: [[1, 2, 3], [4, 5], [6], [7], [8]],
    examples: ['Maps apps find the fastest route with Dijkstra-style search.', 'Network routing (OSPF) uses shortest paths.'],
  },
  'dsa-mst': {
    lines: ['kruskal(edges):', '    sort edges by weight', '    for (u, v, w) in edges:', '        if find(u) != find(v):', '            union(u, v);  mst.add((u, v, w))', 'find(x): if parent[x] != x: parent[x] = find(parent[x])   // path compression', '         return parent[x]', 'union(a, b): attach the shorter tree under the taller   // by rank'],
    hl: [[1, 2], [3, 4], [5], [6, 7, 8]],
    examples: ['Laying the cheapest cable network that connects every town.', 'Union-find groups duplicate accounts that share an email or phone.'],
  },
  'dsa-adv-graphs': {
    lines: ['dfs(u): tin[u] = low[u] = timer++', '    for v in adj[u]:', '        if v unvisited: dfs(v);  low[u] = min(low[u], low[v])', '        else:           low[u] = min(low[u], tin[v])', 'SCC root when low[u] == tin[u]  (Tarjan)', 'bridge u–v when low[v] > tin[u]', 'Euler path: 0 or 2 odd-degree nodes (undirected)'],
    hl: [[1, 2, 3, 4], [5], [6], [7]],
    examples: ['Bridges are the single network links whose failure splits a network.', 'SCCs find groups of web pages that all link to each other.'],
  },
  'dsa-compsorts': {
    lines: ['bubble/insertion: swap neighbours, O(n²)', 'mergeSort(a):', '    if len(a) <= 1: return a', '    L = mergeSort(left half);  R = mergeSort(right half)', '    return merge(L, R)         // take the smaller head each time', 'quickSort(a):', '    p = pivot;  partition into < p, = p, > p', '    quickSort each side', 'result: sorted, O(n log n) average'],
    hl: [[1], [2, 3, 4], [5], [6, 7, 8], [9]],
    examples: ['Spreadsheet column sorting.', 'Python and Java sort objects with Timsort, a merge-sort hybrid.'],
  },
  'dsa-linsorts': {
    lines: ['countingSort(a, maxKey):', '    count[k] += 1 for each key k', '    output each k, count[k] times', 'radixSort(a): stable sort by each digit, least significant first', 'bucketSort(a): spread into range buckets, sort each, concatenate', 'O(n + k) when keys are small integers'],
    hl: [[1, 2], [4], [5], [3, 6]],
    examples: ['Sorting exam scores (0–100) with counting sort.', 'Sorting fixed-length IDs or postcodes with radix sort.'],
  },
  'dsa-binsearch': {
    lines: ['lo = 0;  hi = n - 1', 'while lo <= hi:', '    mid = lo + (hi - lo) / 2', '    if a[mid] == x: return mid', '    if a[mid] > x:  hi = mid - 1', '    else:           lo = mid + 1', 'answerSearch: smallest x where feasible(x) is true'],
    hl: [[1, 2, 3, 4], [5], [6], [7]],
    examples: ['git bisect finds the commit that broke a build.', 'Finding the smallest server size that meets a latency target.'],
  },
  'dsa-twoptr': {
    lines: ['pairSum(sorted, target):', '    l = 0;  r = n - 1', '    while l < r: compare a[l] + a[r]; move l or r', 'longestWindow(a):', '    l = 0', '    for r in 0..n-1:', '        add a[r] to window', '        while window invalid: remove a[l];  l += 1', '        best = max(best, r - l + 1)'],
    hl: [[1, 2, 3], [6, 7], [8], [9]],
    examples: ['Longest streak of days under budget.', 'Rate limiters count requests in a sliding time window.'],
  },
  'dsa-dnc': {
    lines: ['solve(problem):', '    if small: solve directly', '    split into parts            // divide', '    results = solve(each part)  // conquer', '    return combine(results)     // combine', 'T(n) = a·T(n/b) + f(n)  → Master theorem'],
    hl: [[1, 2, 3], [4], [5], [6]],
    examples: ['MapReduce splits big data jobs the same way.', 'Merge sort and fast multiplication.'],
  },
  'dsa-backtracking': {
    lines: ['backtrack(partial):', '    if partial is complete: record it;  return', '    for choice in options:', '        if valid(partial + choice):', '            add choice', '            backtrack(partial)', '            remove choice           // undo'],
    hl: [[3, 5], [4], [7], [2]],
    examples: ['Sudoku solvers.', 'Generating every seating plan that satisfies constraints.'],
  },
  'dsa-greedy': {
    lines: ['intervals.sortBy(end)', 'lastEnd = -∞', 'for (s, e) in intervals:', '    if s >= lastEnd: take it;  lastEnd = e', 'prove: swapping in the greedy choice never makes things worse', 'fails: coins {1, 3, 4}, amount 6 → greedy 4+1+1, best 3+3'],
    hl: [[1], [2, 3, 4], [5], [6]],
    examples: ['Booking the most meetings into one room.', 'Huffman coding in ZIP files is greedy.'],
  },
  'dsa-dp-found': {
    lines: ['fib(n) = fib(n-1) + fib(n-2)        // recomputes a lot', 'memo = {}', 'fib(n): if n in memo: return memo[n]', '        memo[n] = fib(n-1) + fib(n-2);  return memo[n]', 'table: dp[0] = 0; dp[1] = 1', '       for i in 2..n: dp[i] = dp[i-1] + dp[i-2]'],
    hl: [[1], [2, 3, 4], [5, 6], [6]],
    examples: ['Spell-checkers use DP for edit distance.', 'Route planners reuse partial costs instead of recomputing them.'],
  },
  'dsa-dp-classic': {
    lines: ['knapsack: dp[i][w] = max(dp[i-1][w], dp[i-1][w-wt[i]] + val[i])', 'lcs: if a[i] == b[j]: dp[i][j] = dp[i-1][j-1] + 1', '     else:            dp[i][j] = max(dp[i-1][j], dp[i][j-1])', 'lis: for x: replace first tail >= x (binary search), or append', 'recover: walk back from dp[n][m] following the choices'],
    hl: [[1], [2, 3], [4], [5]],
    examples: ['diff and git compare files with LCS.', 'Packing a delivery van by value and weight is knapsack.'],
  },
  'dsa-dp-patterns': {
    lines: ['grid:     dp[r][c] = cost[r][c] + min(dp[r-1][c], dp[r][c-1])', 'interval: dp[l][r] = best split k of dp[l][k] + dp[k+1][r]', 'tree:     dp[node] = combine(dp[child] for each child)', 'bitmask:  dp[mask][i] = best way to visit set "mask" ending at i'],
    hl: [[1], [2], [3], [4]],
    examples: ['Robot path costs on a warehouse grid.', 'Delivery route planning over a small set of stops (bitmask DP).'],
  },
};
