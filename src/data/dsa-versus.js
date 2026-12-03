import { L, M } from './helpers.js';

// "X vs Y" lessons: isometric scenes, pseudocode with per-step highlights,
// and a side-by-side comparison panel (components/VersusPanel.jsx).

// Stage layouts: option A runs along the upper lane in blue, option B along
// the lower lane in amber, matching the colours of the comparison table.
const laneA = (label, u, labelU) => ({ tone: 'info', label, u, v: [-2.65, -0.5], labelU });
const laneB = (label, u, labelU) => ({ tone: 'warn', label, u, v: [0.5, 2.6], labelU });

export default M('dsa-versus', 'DSA 11', 'X vs Y: Choosing the Right Structure', 'Common look-alikes compared side by side: how they differ, real-world uses, and when to pick each.', [
  L('vs-hashmap-hashtable', 'HashMap vs Hashtable (Java)', 'I', 9,
    'Both are Java hash tables with O(1) average lookups. Hashtable is the legacy, fully synchronized class; HashMap is the modern unsynchronized one; ConcurrentHashMap is the thread-safe choice today.',
    ['Thread A', 'Hashtable', 'Thread B', 'HashMap', 'ConcurrentHashMap'],
    [
      ['Same idea', 0, 1, 'put("sku-1", 3)', 'Both store key–value pairs in buckets chosen by the key\'s hash, so get and put are O(1) on average.'],
      ['One lock for everything', 2, 1, 'wait…', 'Every Hashtable method is synchronized on the whole table. Thread B waits even when it wants a different key.'],
      ['No lock at all', 0, 3, 'put', 'HashMap has no locking, so it is faster for one thread, but two threads writing at once can corrupt it or lose updates.'],
      ['Nulls', 0, 3, 'put(null, x)', 'HashMap allows one null key and many null values. Hashtable throws a NullPointerException for either.'],
      ['Modern thread-safe choice', 2, 4, 'put', 'ConcurrentHashMap lets many threads read and write different parts at once, and offers atomic helpers like merge and computeIfAbsent.'],
      ['What to use', 0, 3, 'decide', 'Single thread: HashMap. Shared between threads: ConcurrentHashMap. Hashtable only when old code requires it.'],
    ],
    ['HashMap: fast, not thread-safe, allows nulls.', 'Hashtable: legacy, synchronized on every call, no nulls.', 'ConcurrentHashMap replaces Hashtable for shared maps.'],
    ['A cache is updated by many request threads at once. Which map fits best?', ['HashMap', 'Hashtable', 'ConcurrentHashMap', 'TreeMap'], 2, 'It is thread-safe without one big lock, and has atomic update helpers.'],
    'Java HashMap vs Hashtable vs ConcurrentHashMap',
    {
      flow: {
        curve: true,
        pos: [[0, -0.9], [3.2, 0], [0, 0.9], [3.2, -2.15], [3.2, 2.15]],
        nodes: { 0: { role: 'thread' }, 1: { tone: 'warn' }, 2: { role: 'thread' }, 3: { tone: 'info' }, 4: { tone: 'good' } },
        tones: { '0-3': 'info', '0-1': 'warn', '2-1': 'warn', '2-4': 'good' },
        lanes: [
          { tone: 'info', label: 'HashMap: one thread', u: [1.9, 5.6], v: [-3.3, -1.15], labelEnd: true },
          { tone: 'warn', label: 'Hashtable: one big lock', u: [1.9, 5.6], v: [-1.0, 1.0], labelEnd: true },
          { tone: 'good', label: 'ConcurrentHashMap: shared', u: [1.9, 5.6], v: [1.15, 3.3], labelEnd: true, labelAt: 'top' },
        ],
      },
      code: {
        lines: [
          '// Java',
          'Map<String,Integer> stock = new HashMap<>();        // one thread',
          'stock.put("sku-1", 3);   stock.get("sku-1");',
          '',
          'Hashtable<String,Integer> old = new Hashtable<>();  // legacy',
          'synchronized put(k, v) { ... }    // locks the whole table',
          '',
          'stock.put(null, 0);      // OK in HashMap',
          'old.put(null, 0);        // NullPointerException',
          '',
          'Map<String,Integer> live = new ConcurrentHashMap<>();',
          'live.merge("sku-1", 1, Integer::sum);   // atomic increment',
        ],
        hl: [[2, 3, 5], [5, 6], [2, 3], [8, 9], [11, 12], [2, 11]],
        examples: ['Request-scoped data inside one method: HashMap.', 'A shared in-memory cache or counter in a web server: ConcurrentHashMap.', 'Hashtable shows up mainly in old code, such as legacy java.util.Properties.'],
      },
      versus: {
        a: { name: 'HashMap', note: 'Java 1.2+' },
        b: { name: 'Hashtable', note: 'Java 1.0, legacy' },
        rows: [
          ['Thread-safe', 'No', 'Yes: every method synchronized'],
          ['Speed, one thread', 'Faster, no locking', 'Slower, a lock on every call'],
          ['Null keys / values', 'One null key, many null values', 'Neither: throws NullPointerException'],
          ['Iterators', 'Fail-fast', 'Enumeration (legacy) or fail-fast iterators'],
          ['Big buckets', 'Turn into small trees (Java 8+)', 'Stay as lists'],
          ['Use today', 'Default map for one thread', 'Avoid: use ConcurrentHashMap instead'],
        ],
        pick: 'Pick HashMap for single-threaded code. For shared maps, skip Hashtable and use ConcurrentHashMap.',
      },
    }),

  L('vs-array-linkedlist', 'Array vs Linked List', 'B', 8,
    'Arrays keep items side by side for instant indexing; linked lists chain nodes with pointers for cheap inserts once you are at the right spot.',
    ['Index', 'Array', 'Node A', 'Node B', 'Node C'],
    [
      ['Jump to item 5', 0, 1, 'a[5]', 'An array computes the address of item 5 directly: O(1).'],
      ['Walk to item 5', 2, 3, 'next, next…', 'A linked list must follow pointers from the head: O(n).'],
      ['Insert in the middle', 1, 1, 'shift', 'An array shifts every later item one step: O(n).'],
      ['Relink', 3, 4, 'relink', 'A linked list changes two pointers once you hold the node: O(1).'],
      ['Cache friendly', 1, 1, 'contiguous', 'Arrays sit together in memory, so CPUs read them very fast. Lists scatter nodes and miss the cache.'],
    ],
    ['Arrays: fast indexing and scanning.', 'Linked lists: cheap insert and delete at a known node.', 'In practice dynamic arrays win most of the time.'],
    ['Which is faster for reading item 1,000 directly?', ['Linked list', 'Array', 'Both the same', 'Neither'], 1, 'Arrays index in O(1).'],
    'array vs linked list explained',
    {
      flow: {
        curve: true,
        pos: [[0, -1.3], [2.4, -1.3], [0.4, 1.3], [2.4, 1.3], [4.4, 1.3]],
        nodes: { 0: { kind: 'service', role: 'position' }, 1: { kind: 'store', role: 'array', tone: 'info' }, 2: { role: 'node' }, 3: { role: 'node' }, 4: { role: 'node' } },
        tones: { '0-1': 'info', '2-3': 'warn', '3-4': 'warn' },
        lanes: [laneA('Array: one block of memory', [-0.9, 5.3], 3.9), laneB('Linked list: nodes and pointers', [-0.9, 5.3], 1.4)],
      },
      code: {
        lines: ['array: get(i) = data[i]                 // O(1)', 'list:  get(i): n = head; repeat i times: n = n.next   // O(n)', 'array: insertAt(i): shift right, then write   // O(n)', 'list:  insertAfter(a, x): x.next = a.next; a.next = x   // O(1)', 'arrays are contiguous → CPU cache friendly'],
        hl: [[1], [2], [3], [4], [5]],
        examples: ['Arrays: image pixels, lists of products on a page, ArrayList.', 'Linked lists: LRU caches (with a hash map), undo history, OS free-memory lists.'],
      },
      versus: {
        a: { name: 'Array (dynamic)', note: 'ArrayList, Python list' },
        b: { name: 'Linked list', note: 'LinkedList' },
        rows: [
          ['Get item i', 'O(1)', 'O(n)'],
          ['Insert/delete at front', 'O(n)', 'O(1)'],
          ['Insert at a known node', 'O(n)', 'O(1)'],
          ['Append at end', 'O(1) amortised', 'O(1) with a tail pointer'],
          ['Memory', 'Compact, cache friendly', 'Extra pointer per node, scattered'],
        ],
        pick: 'Default to a dynamic array. Pick a linked list when you insert and delete at known positions all the time, as in an LRU cache.',
      },
    }),

  L('vs-stack-queue', 'Stack vs Queue', 'B', 8,
    'A stack hands back the newest item first (LIFO); a queue hands back the oldest first (FIFO). The order decides what they are good at.',
    ['Producer', 'Stack', 'Queue', 'Consumer'],
    [
      ['Add three items', 0, 1, 'A, B, C', 'Push A, B and C onto a stack, and enqueue A, B and C into a queue.'],
      ['Stack: last in, first out', 1, 3, 'C', 'The stack returns C first, the most recent item.'],
      ['Queue: first in, first out', 2, 3, 'A', 'The queue returns A first, the oldest item.'],
      ['Where each shines', 0, 2, 'jobs', 'Stacks suit undo and nested work. Queues suit fair, in-order processing.'],
    ],
    ['Stack = LIFO; queue = FIFO.', 'Both are O(1) for add and remove.', 'In Java, ArrayDeque serves as both.'],
    ['Customer support tickets should be handled in arrival order. Which fits?', ['Stack', 'Queue', 'Heap', 'Tree'], 1, 'FIFO keeps it fair.'],
    'stack vs queue data structure',
    {
      flow: {
        curve: true,
        pos: [[0, 0], [2.2, -1.3], [2.2, 1.3], [4.4, 0]],
        nodes: { 1: { tone: 'info' }, 2: { tone: 'warn' } },
        tones: { '0-1': 'info', '1-3': 'info', '0-2': 'warn', '2-3': 'warn' },
        lanes: [laneA('Stack: last in, first out', [1.1, 5.4], 3.3), laneB('Queue: first in, first out', [1.1, 5.4], 3.3)],
      },
      code: {
        lines: ['stack.push("A"); stack.push("B"); stack.push("C")', 'stack.pop()      // "C"  newest first (LIFO)', 'queue.add("A");  queue.add("B");  queue.add("C")', 'queue.poll()     // "A"  oldest first (FIFO)', '// Java: Deque<String> d = new ArrayDeque<>();  works as both'],
        hl: [[1, 3], [2], [4], [5]],
        examples: ['Stack: undo, browser back button, matching brackets, the call stack.', 'Queue: print jobs, message queues such as SQS, BFS on graphs.'],
      },
      versus: {
        a: { name: 'Stack', note: 'LIFO' },
        b: { name: 'Queue', note: 'FIFO' },
        rows: [
          ['Removes', 'Newest item', 'Oldest item'],
          ['Main operations', 'push, pop, peek', 'enqueue (offer), dequeue (poll), peek'],
          ['Cost', 'O(1)', 'O(1)'],
          ['Graph search', 'Depth-first search', 'Breadth-first search'],
          ['Java class to use', 'ArrayDeque (not legacy Stack)', 'ArrayDeque or LinkedList'],
        ],
        pick: 'Use a stack when the latest thing must be handled first; use a queue when order of arrival matters.',
      },
    }),

  L('vs-bfs-dfs', 'BFS vs DFS', 'I', 9,
    'Breadth-first search explores the graph layer by layer with a queue; depth-first search goes as deep as it can with a stack or recursion.',
    ['Start', 'BFS queue', 'DFS stack', 'Visited', 'Goal'],
    [
      ['Same graph', 0, 3, 'mark start', 'Both start at one node and keep a visited set so no node is processed twice.'],
      ['BFS: ring by ring', 0, 1, 'layer 1, 2…', 'BFS visits all neighbours first, then their neighbours, using a queue.'],
      ['Shortest hops', 1, 4, 'fewest edges', 'In an unweighted graph, the first time BFS reaches the goal is via the fewest edges.'],
      ['DFS: dive deep', 0, 2, 'go deeper', 'DFS follows one path to the end before backing up, using a stack or recursion.'],
      ['What DFS is good at', 2, 3, 'cycles, order', 'DFS finds cycles, connected parts and topological order, and uses little memory on wide graphs.'],
    ],
    ['BFS: queue, layers, shortest path in unweighted graphs.', 'DFS: stack/recursion, deep paths, cycles and ordering.', 'Both are O(V + E).'],
    ['You need the fewest clicks between two web pages. Which search?', ['DFS', 'BFS', 'Either gives the shortest', 'Binary search'], 1, 'BFS reaches nodes in order of distance.'],
    'BFS vs DFS graph traversal',
    {
      flow: {
        curve: true,
        pos: [[0, 0], [2.2, -1.3], [2.2, 1.3], [4.4, 1.3], [4.4, -1.3]],
        nodes: { 1: { tone: 'info' }, 2: { tone: 'warn' }, 4: { role: 'target' } },
        tones: { '0-1': 'info', '1-4': 'info', '0-2': 'warn', '2-3': 'warn' },
        lanes: [laneA('BFS: ring by ring', [1.1, 5.5], 3.3), laneB('DFS: dive deep', [1.1, 5.5], 3.3)],
      },
      code: {
        lines: ['visited = {start}', 'bfs: q = queue(start)', '     while q: u = q.popFront()', '         for v in adj[u] if v not in visited: visited.add(v); q.pushBack(v)', 'dfs(u): visited.add(u)', '        for v in adj[u] if v not in visited: dfs(v)'],
        hl: [[1], [2, 3, 4], [3, 4], [5, 6], [5, 6]],
        examples: ['BFS: "degrees of separation" on LinkedIn, GPS with equal-cost roads, web crawlers by depth.', 'DFS: maze solving, detecting circular dependencies, flood fill in paint apps.'],
      },
      versus: {
        a: { name: 'BFS', note: 'queue' },
        b: { name: 'DFS', note: 'stack / recursion' },
        rows: [
          ['Order', 'Layer by layer', 'One path deep, then back up'],
          ['Shortest path (unweighted)', 'Yes', 'No'],
          ['Memory', 'Can be large on wide graphs', 'Proportional to depth'],
          ['Great for', 'Nearest results, fewest hops', 'Cycles, topological sort, components'],
          ['Time', 'O(V + E)', 'O(V + E)'],
        ],
        pick: 'Need the closest or fewest steps? BFS. Need to explore everything, detect cycles or order tasks? DFS.',
      },
    }),

  L('vs-hashset-treeset', 'HashSet vs TreeSet (Java)', 'I', 8,
    'Both store unique values. HashSet is a hash table: fastest, no order. TreeSet is a red-black tree: sorted, with range queries, at O(log n).',
    ['App', 'HashSet', 'TreeSet', 'Sorted view'],
    [
      ['Unique values', 0, 1, 'add("kiwi")', 'Both ignore duplicates: adding "kiwi" twice keeps one.'],
      ['Hash for speed', 1, 1, 'O(1)', 'HashSet uses hashing, so add, remove and contains are O(1) on average, but iteration order is unpredictable.'],
      ['Tree for order', 0, 2, 'O(log n)', 'TreeSet keeps values sorted in a balanced tree, so each operation is O(log n).'],
      ['Range questions', 2, 3, 'ceiling(50)', 'TreeSet answers "smallest value ≥ 50" or "everything between A and F" directly.'],
    ],
    ['HashSet: fastest membership checks, no order.', 'TreeSet: sorted, supports floor/ceiling/ranges.', 'LinkedHashSet keeps insertion order.'],
    ['You need to show unique tags in alphabetical order as they change. Which set?', ['HashSet', 'TreeSet', 'Either', 'An array'], 1, 'TreeSet keeps values sorted at all times.'],
    'Java HashSet vs TreeSet',
    {
      flow: {
        curve: true,
        pos: [[0, 0], [2.2, -1.3], [2.2, 1.3], [4.4, 1.3]],
        nodes: { 1: { tone: 'info' }, 2: { tone: 'warn' } },
        tones: { '0-1': 'info', '0-2': 'warn', '2-3': 'warn' },
        lanes: [laneA('HashSet: hashing, no order', [1.1, 5.5], 3.3), laneB('TreeSet: sorted tree', [1.1, 5.5], 3.3)],
      },
      code: {
        lines: ['// Java', 'Set<String> seen = new HashSet<>();', 'seen.add("kiwi"); seen.add("kiwi");   // still one', 'seen.contains("kiwi");                // O(1) average', 'TreeSet<Integer> prices = new TreeSet<>(List.of(20, 50, 80));', 'prices.first();         // 20, always sorted', 'prices.ceiling(45);     // 50: smallest ≥ 45', 'prices.subSet(20, 80);  // range view'],
        hl: [[2, 3], [4], [5, 6], [7, 8]],
        examples: ['HashSet: "have we already processed this order id?"', 'TreeSet: available appointment times, so you can find the next free slot after 2 pm.'],
      },
      versus: {
        a: { name: 'HashSet', note: 'hash table' },
        b: { name: 'TreeSet', note: 'red-black tree' },
        rows: [
          ['add / remove / contains', 'O(1) average', 'O(log n)'],
          ['Order', 'None (unpredictable)', 'Sorted (natural or Comparator)'],
          ['Range and nearest queries', 'No', 'floor, ceiling, subSet, headSet'],
          ['null', 'One null allowed', 'Not with natural ordering (NullPointerException)'],
          ['Needs', 'Good hashCode and equals', 'Comparable or a Comparator'],
        ],
        pick: 'Only need "is it in the set?": HashSet. Need sorted output or "next value after X": TreeSet.',
      },
    }),
]);
