"""Additional coding questions (original statements). Same conventions as question_bank.py: starter
code in six languages whose `main` runs a few tests and prints PASS/FAIL lines."""

from __future__ import annotations

from .question_bank import BankQuestion

CPP_INCLUDES = "\n".join(
    f"#include <{h}>"
    for h in ["algorithm", "deque", "iostream", "list", "map", "queue", "set", "string", "unordered_map", "unordered_set", "utility", "vector"]
)


def _go_check() -> str:
    return '''	status := "FAIL"
	if reflect.DeepEqual(got, want) {
		status = "PASS"
	}'''


LRU_CACHE = BankQuestion(
    id="lru-cache",
    title="Least-Recently-Used Cache",
    difficulty="medium",
    topics=["design", "hash map", "linked list", "cache"],
    levels=["mid", "senior", "staff"],
    prompt="""Build a fixed-capacity key/value cache. `get(key)` returns the stored value or `-1`. `put(key, value)` inserts or updates a key. When the cache is full, inserting a **new** key first evicts the entry that was used least recently (both `get` and `put` count as a use). Both operations should run in **O(1)** time.

**Example**
```
cache = LRUCache(2)
put(1, 10); put(2, 20)
get(1)      → 10      # 1 is now the most recent
put(3, 30)            # evicts 2
get(2)      → -1
```""",
    starter_code={
        "python": """class LRUCache:
    def __init__(self, capacity: int):
        self.capacity = capacity
        # TODO

    def get(self, key: int) -> int:
        # TODO: return the value, or -1 if missing
        return -1

    def put(self, key: int, value: int) -> None:
        # TODO
        pass


if __name__ == "__main__":
    cache = LRUCache(2)
    cache.put(1, 10)
    cache.put(2, 20)
    got = [cache.get(1)]
    cache.put(3, 30)  # evicts key 2
    got.append(cache.get(2))
    cache.put(4, 40)  # evicts key 1
    got += [cache.get(1), cache.get(3), cache.get(4)]
    expected = [10, -1, -1, 30, 40]
    print("PASS" if got == expected else "FAIL", got, "expected", expected)
""",
        "javascript": """class LRUCache {
  constructor(capacity) {
    this.capacity = capacity;
    // TODO
  }

  get(key) {
    // TODO: return the value, or -1 if missing
    return -1;
  }

  put(key, value) {
    // TODO
  }
}

const cache = new LRUCache(2);
cache.put(1, 10);
cache.put(2, 20);
const got = [cache.get(1)];
cache.put(3, 30); // evicts key 2
got.push(cache.get(2));
cache.put(4, 40); // evicts key 1
got.push(cache.get(1), cache.get(3), cache.get(4));
const expected = [10, -1, -1, 30, 40];
console.log(JSON.stringify(got) === JSON.stringify(expected) ? "PASS" : "FAIL", JSON.stringify(got), "expected", JSON.stringify(expected));
""",
        "typescript": """class LRUCache {
  capacity: number;

  constructor(capacity: number) {
    this.capacity = capacity;
    // TODO
  }

  get(key: number): number {
    // TODO: return the value, or -1 if missing
    return -1;
  }

  put(key: number, value: number): void {
    // TODO
  }
}

const cache = new LRUCache(2);
cache.put(1, 10);
cache.put(2, 20);
const got: number[] = [cache.get(1)];
cache.put(3, 30); // evicts key 2
got.push(cache.get(2));
cache.put(4, 40); // evicts key 1
got.push(cache.get(1), cache.get(3), cache.get(4));
const expected = [10, -1, -1, 30, 40];
console.log(JSON.stringify(got) === JSON.stringify(expected) ? "PASS" : "FAIL", JSON.stringify(got), "expected", JSON.stringify(expected));
""",
        "java": """import java.util.*;

class Main {
    public static void main(String[] args) {
        LRUCache cache = new LRUCache(2);
        cache.put(1, 10);
        cache.put(2, 20);
        List<Integer> got = new ArrayList<>();
        got.add(cache.get(1));
        cache.put(3, 30); // evicts key 2
        got.add(cache.get(2));
        cache.put(4, 40); // evicts key 1
        got.add(cache.get(1));
        got.add(cache.get(3));
        got.add(cache.get(4));
        List<Integer> expected = List.of(10, -1, -1, 30, 40);
        System.out.println((got.equals(expected) ? "PASS " : "FAIL ") + got + " expected " + expected);
    }
}

class LRUCache {
    private final int capacity;

    LRUCache(int capacity) {
        this.capacity = capacity;
        // TODO
    }

    int get(int key) {
        // TODO: return the value, or -1 if missing
        return -1;
    }

    void put(int key, int value) {
        // TODO
    }
}
""",
        "cpp": CPP_INCLUDES
        + """
using namespace std;

class LRUCache {
public:
    explicit LRUCache(int capacity) : capacity_(capacity) {
        // TODO
    }

    int get(int key) {
        // TODO: return the value, or -1 if missing
        return -1;
    }

    void put(int key, int value) {
        // TODO
    }

private:
    int capacity_;
};

int main() {
    LRUCache cache(2);
    cache.put(1, 10);
    cache.put(2, 20);
    vector<int> got{cache.get(1)};
    cache.put(3, 30);  // evicts key 2
    got.push_back(cache.get(2));
    cache.put(4, 40);  // evicts key 1
    got.push_back(cache.get(1));
    got.push_back(cache.get(3));
    got.push_back(cache.get(4));
    vector<int> expected{10, -1, -1, 30, 40};
    cout << (got == expected ? "PASS" : "FAIL") << "\\n";
}
""",
        "go": """package main

import (
	"fmt"
	"reflect"
)

type LRUCache struct {
	capacity int
	// TODO: add fields
}

func NewLRUCache(capacity int) *LRUCache {
	return &LRUCache{capacity: capacity}
}

// Get returns the value, or -1 if missing.
func (c *LRUCache) Get(key int) int {
	// TODO
	return -1
}

func (c *LRUCache) Put(key, value int) {
	// TODO
}

func main() {
	cache := NewLRUCache(2)
	cache.Put(1, 10)
	cache.Put(2, 20)
	got := []int{cache.Get(1)}
	cache.Put(3, 30) // evicts key 2
	got = append(got, cache.Get(2))
	cache.Put(4, 40) // evicts key 1
	got = append(got, cache.Get(1), cache.Get(3), cache.Get(4))
	want := []int{10, -1, -1, 30, 40}
"""
        + _go_check()
        + """
	fmt.Println(status, got, "expected", want)
}
""",
    },
    expected_approach="Hash map from key to node plus a doubly linked list ordered by recency (or an ordered map). get moves the node to the front; put updates/moves or inserts at the front and evicts the tail when over capacity.",
    ideal_time_complexity="O(1) per operation",
    ideal_space_complexity="O(capacity)",
    hint_ladder=[
        "Which structure gives O(1) lookup by key? Which one lets you reorder by recency in O(1)?",
        "Combine a hash map with a doubly linked list: what does each node need to store so you can evict from the map too?",
        "Map key → node; on every get/put move the node to the head; on insert past capacity remove the tail node and delete its key.",
    ],
    follow_ups=["How would you make it thread-safe?", "How would you add a time-to-live per entry?"],
)

TOP_K_FREQUENT = BankQuestion(
    id="top-k-frequent",
    title="Most Frequent Values",
    difficulty="medium",
    topics=["hash map", "heap", "sorting", "bucket sort"],
    levels=["junior", "mid", "senior"],
    prompt="""Given an integer array `nums` and an integer `k`, return the `k` values that occur most often. Order the result by **frequency (highest first)**, breaking ties by the **smaller value first**.

**Example**
```
nums = [4, 1, 2, 2, 4, 4, 3, 1], k = 2
output = [4, 1]     # 4 appears 3 times; 1 and 2 appear twice, 1 is smaller
```""",
    starter_code={
        "python": """def top_k_frequent(nums: list[int], k: int) -> list[int]:
    # TODO
    return []


if __name__ == "__main__":
    tests = [
        ([4, 1, 2, 2, 4, 4, 3, 1], 2, [4, 1]),
        ([7], 1, [7]),
        ([5, 5, 6, 6, 7], 3, [5, 6, 7]),
    ]
    for nums, k, expected in tests:
        got = top_k_frequent(nums, k)
        print("PASS" if got == expected else "FAIL", got, "expected", expected)
""",
        "javascript": """function topKFrequent(nums, k) {
  // TODO
  return [];
}

const tests = [
  [[4, 1, 2, 2, 4, 4, 3, 1], 2, [4, 1]],
  [[7], 1, [7]],
  [[5, 5, 6, 6, 7], 3, [5, 6, 7]],
];
for (const [nums, k, expected] of tests) {
  const got = topKFrequent(nums, k);
  console.log(JSON.stringify(got) === JSON.stringify(expected) ? "PASS" : "FAIL", JSON.stringify(got), "expected", JSON.stringify(expected));
}
""",
        "typescript": """function topKFrequent(nums: number[], k: number): number[] {
  // TODO
  return [];
}

const tests: [number[], number, number[]][] = [
  [[4, 1, 2, 2, 4, 4, 3, 1], 2, [4, 1]],
  [[7], 1, [7]],
  [[5, 5, 6, 6, 7], 3, [5, 6, 7]],
];
for (const [nums, k, expected] of tests) {
  const got = topKFrequent(nums, k);
  console.log(JSON.stringify(got) === JSON.stringify(expected) ? "PASS" : "FAIL", JSON.stringify(got), "expected", JSON.stringify(expected));
}
""",
        "java": """import java.util.*;

class Main {
    static List<Integer> topKFrequent(int[] nums, int k) {
        // TODO
        return new ArrayList<>();
    }

    public static void main(String[] args) {
        int[][] nums = {{4, 1, 2, 2, 4, 4, 3, 1}, {7}, {5, 5, 6, 6, 7}};
        int[] ks = {2, 1, 3};
        List<List<Integer>> expected = List.of(List.of(4, 1), List.of(7), List.of(5, 6, 7));
        for (int t = 0; t < ks.length; t++) {
            List<Integer> got = topKFrequent(nums[t], ks[t]);
            System.out.println((got.equals(expected.get(t)) ? "PASS " : "FAIL ") + got + " expected " + expected.get(t));
        }
    }
}
""",
        "cpp": CPP_INCLUDES
        + """
using namespace std;

vector<int> topKFrequent(const vector<int>& nums, int k) {
    // TODO
    return {};
}

int main() {
    vector<vector<int>> nums = {{4, 1, 2, 2, 4, 4, 3, 1}, {7}, {5, 5, 6, 6, 7}};
    vector<int> ks = {2, 1, 3};
    vector<vector<int>> expected = {{4, 1}, {7}, {5, 6, 7}};
    for (size_t t = 0; t < ks.size(); t++) {
        auto got = topKFrequent(nums[t], ks[t]);
        cout << (got == expected[t] ? "PASS" : "FAIL") << "\\n";
    }
}
""",
        "go": """package main

import (
	"fmt"
	"reflect"
)

func topKFrequent(nums []int, k int) []int {
	// TODO
	return []int{}
}

func main() {
	tests := []struct {
		nums []int
		k    int
		want []int
	}{
		{[]int{4, 1, 2, 2, 4, 4, 3, 1}, 2, []int{4, 1}},
		{[]int{7}, 1, []int{7}},
		{[]int{5, 5, 6, 6, 7}, 3, []int{5, 6, 7}},
	}
	for _, t := range tests {
		got, want := topKFrequent(t.nums, t.k), t.want
"""
        + _go_check().replace("\n\t", "\n\t\t")
        + """
		fmt.Println(status, got, "expected", want)
	}
}
""",
    },
    expected_approach="Count with a hash map, then sort the distinct values by (-count, value) and take k; or keep a size-k heap; or bucket by count for O(n).",
    ideal_time_complexity="O(n log n) sort, O(n log k) heap, or O(n) buckets",
    ideal_space_complexity="O(n)",
    hint_ladder=[
        "First, how would you know how often each value appears?",
        "Once you have counts, you need the k largest by count with a tie-break. Sorting works; can a heap of size k do better?",
        "Count into a map, sort entries by (-count, value), return the first k values.",
    ],
    follow_ups=["Can you do it in linear time?", "What if the stream of numbers is too large to fit in memory?"],
)

COUNT_ISLANDS = BankQuestion(
    id="count-islands",
    title="Count the Islands",
    difficulty="medium",
    topics=["graphs", "bfs", "dfs", "grid", "union find"],
    levels=["junior", "mid", "senior"],
    prompt="""You're given a grid of `'1'` (land) and `'0'` (water) cells as a list of strings. An **island** is a group of land cells connected horizontally or vertically (not diagonally). Return the number of islands.

**Example**
```
grid = ["11000",
        "11000",
        "00100",
        "00011"]
output = 3
```""",
    starter_code={
        "python": """def count_islands(grid: list[str]) -> int:
    # TODO
    return 0


if __name__ == "__main__":
    tests = [
        (["11000", "11000", "00100", "00011"], 3),
        (["111", "010", "111"], 1),
        (["000"], 0),
        (["101", "010", "101"], 5),
    ]
    for grid, expected in tests:
        got = count_islands(grid)
        print("PASS" if got == expected else "FAIL", got, "expected", expected)
""",
        "javascript": """function countIslands(grid) {
  // TODO
  return 0;
}

const tests = [
  [["11000", "11000", "00100", "00011"], 3],
  [["111", "010", "111"], 1],
  [["000"], 0],
  [["101", "010", "101"], 5],
];
for (const [grid, expected] of tests) {
  const got = countIslands(grid);
  console.log(got === expected ? "PASS" : "FAIL", got, "expected", expected);
}
""",
        "typescript": """function countIslands(grid: string[]): number {
  // TODO
  return 0;
}

const tests: [string[], number][] = [
  [["11000", "11000", "00100", "00011"], 3],
  [["111", "010", "111"], 1],
  [["000"], 0],
  [["101", "010", "101"], 5],
];
for (const [grid, expected] of tests) {
  const got = countIslands(grid);
  console.log(got === expected ? "PASS" : "FAIL", got, "expected", expected);
}
""",
        "java": """import java.util.*;

class Main {
    static int countIslands(String[] grid) {
        // TODO
        return 0;
    }

    public static void main(String[] args) {
        String[][] grids = {{"11000", "11000", "00100", "00011"}, {"111", "010", "111"}, {"000"}, {"101", "010", "101"}};
        int[] expected = {3, 1, 0, 5};
        for (int t = 0; t < grids.length; t++) {
            int got = countIslands(grids[t]);
            System.out.println((got == expected[t] ? "PASS " : "FAIL ") + got + " expected " + expected[t]);
        }
    }
}
""",
        "cpp": CPP_INCLUDES
        + """
using namespace std;

int countIslands(const vector<string>& grid) {
    // TODO
    return 0;
}

int main() {
    vector<pair<vector<string>, int>> tests = {
        {{"11000", "11000", "00100", "00011"}, 3},
        {{"111", "010", "111"}, 1},
        {{"000"}, 0},
        {{"101", "010", "101"}, 5},
    };
    for (auto& [grid, expected] : tests) {
        int got = countIslands(grid);
        cout << (got == expected ? "PASS " : "FAIL ") << got << " expected " << expected << "\\n";
    }
}
""",
        "go": """package main

import "fmt"

func countIslands(grid []string) int {
	// TODO
	return 0
}

func main() {
	tests := []struct {
		grid []string
		want int
	}{
		{[]string{"11000", "11000", "00100", "00011"}, 3},
		{[]string{"111", "010", "111"}, 1},
		{[]string{"000"}, 0},
		{[]string{"101", "010", "101"}, 5},
	}
	for _, t := range tests {
		got := countIslands(t.grid)
		status := "FAIL"
		if got == t.want {
			status = "PASS"
		}
		fmt.Println(status, got, "expected", t.want)
	}
}
""",
    },
    expected_approach="Scan every cell; on unvisited land, increment the count and flood-fill (DFS/BFS) its island marking cells visited. Union-find is an alternative.",
    ideal_time_complexity="O(rows × cols)",
    ideal_space_complexity="O(rows × cols) for visited / recursion",
    hint_ladder=[
        "When you find a land cell you haven't seen, what should happen to the rest of its island?",
        "Think of the grid as a graph: each land cell connects to up to four neighbours. Which traversal visits a whole component?",
        "Loop over cells; on unvisited '1', count += 1 and BFS/DFS marking all connected land as visited.",
    ],
    follow_ups=["What if the grid is too large for recursion?", "How would you count islands if cells are added one at a time?"],
)

MERGE_SORTED = BankQuestion(
    id="merge-k-sorted",
    title="Merge K Sorted Lists",
    difficulty="hard",
    topics=["heap", "divide and conquer", "merge", "sorting"],
    levels=["mid", "senior", "staff"],
    prompt="""You're given `k` lists of integers, each sorted in ascending order. Merge them into one ascending list. Aim for better than sorting everything from scratch.

**Example**
```
lists = [[1, 4, 7], [2, 5], [0, 6, 8, 9]]
output = [0, 1, 2, 4, 5, 6, 7, 8, 9]
```""",
    starter_code={
        "python": """def merge_k_sorted(lists: list[list[int]]) -> list[int]:
    # TODO
    return []


if __name__ == "__main__":
    tests = [
        ([[1, 4, 7], [2, 5], [0, 6, 8, 9]], [0, 1, 2, 4, 5, 6, 7, 8, 9]),
        ([[], [3], []], [3]),
        ([], []),
        ([[1, 1], [1, 2]], [1, 1, 1, 2]),
    ]
    for lists, expected in tests:
        got = merge_k_sorted(lists)
        print("PASS" if got == expected else "FAIL", got, "expected", expected)
""",
        "javascript": """function mergeKSorted(lists) {
  // TODO
  return [];
}

const tests = [
  [[[1, 4, 7], [2, 5], [0, 6, 8, 9]], [0, 1, 2, 4, 5, 6, 7, 8, 9]],
  [[[], [3], []], [3]],
  [[], []],
  [[[1, 1], [1, 2]], [1, 1, 1, 2]],
];
for (const [lists, expected] of tests) {
  const got = mergeKSorted(lists);
  console.log(JSON.stringify(got) === JSON.stringify(expected) ? "PASS" : "FAIL", JSON.stringify(got), "expected", JSON.stringify(expected));
}
""",
        "typescript": """function mergeKSorted(lists: number[][]): number[] {
  // TODO
  return [];
}

const tests: [number[][], number[]][] = [
  [[[1, 4, 7], [2, 5], [0, 6, 8, 9]], [0, 1, 2, 4, 5, 6, 7, 8, 9]],
  [[[], [3], []], [3]],
  [[], []],
  [[[1, 1], [1, 2]], [1, 1, 1, 2]],
];
for (const [lists, expected] of tests) {
  const got = mergeKSorted(lists);
  console.log(JSON.stringify(got) === JSON.stringify(expected) ? "PASS" : "FAIL", JSON.stringify(got), "expected", JSON.stringify(expected));
}
""",
        "java": """import java.util.*;

class Main {
    static List<Integer> mergeKSorted(List<List<Integer>> lists) {
        // TODO
        return new ArrayList<>();
    }

    public static void main(String[] args) {
        List<List<List<Integer>>> inputs = List.of(
            List.of(List.of(1, 4, 7), List.of(2, 5), List.of(0, 6, 8, 9)),
            List.of(List.of(), List.of(3), List.of()),
            List.of(),
            List.of(List.of(1, 1), List.of(1, 2)));
        List<List<Integer>> expected = List.of(List.of(0, 1, 2, 4, 5, 6, 7, 8, 9), List.of(3), List.of(), List.of(1, 1, 1, 2));
        for (int t = 0; t < inputs.size(); t++) {
            List<Integer> got = mergeKSorted(inputs.get(t));
            System.out.println((got.equals(expected.get(t)) ? "PASS " : "FAIL ") + got + " expected " + expected.get(t));
        }
    }
}
""",
        "cpp": CPP_INCLUDES
        + """
using namespace std;

vector<int> mergeKSorted(const vector<vector<int>>& lists) {
    // TODO
    return {};
}

int main() {
    vector<pair<vector<vector<int>>, vector<int>>> tests = {
        {{{1, 4, 7}, {2, 5}, {0, 6, 8, 9}}, {0, 1, 2, 4, 5, 6, 7, 8, 9}},
        {{{}, {3}, {}}, {3}},
        {{}, {}},
        {{{1, 1}, {1, 2}}, {1, 1, 1, 2}},
    };
    for (auto& [lists, expected] : tests) {
        cout << (mergeKSorted(lists) == expected ? "PASS" : "FAIL") << "\\n";
    }
}
""",
        "go": """package main

import (
	"fmt"
	"reflect"
)

func mergeKSorted(lists [][]int) []int {
	// TODO
	return []int{}
}

func main() {
	tests := []struct {
		lists [][]int
		want  []int
	}{
		{[][]int{{1, 4, 7}, {2, 5}, {0, 6, 8, 9}}, []int{0, 1, 2, 4, 5, 6, 7, 8, 9}},
		{[][]int{{}, {3}, {}}, []int{3}},
		{[][]int{}, []int{}},
		{[][]int{{1, 1}, {1, 2}}, []int{1, 1, 1, 2}},
	}
	for _, t := range tests {
		got, want := mergeKSorted(t.lists), t.want
"""
        + _go_check().replace("\n\t", "\n\t\t")
        + """
		fmt.Println(status, got, "expected", want)
	}
}
""",
    },
    expected_approach="Min-heap seeded with the first element of each list (value, list index, element index); pop the smallest, push the next element from the same list. Alternatively merge pairs of lists divide-and-conquer style.",
    ideal_time_complexity="O(N log k) for N total elements",
    ideal_space_complexity="O(k) extra (plus output)",
    hint_ladder=[
        "How do you merge just two sorted lists? What does that cost if you repeat it k times?",
        "At each step you need the smallest of the k current heads. Which structure gives you that quickly?",
        "Push (head value, list idx, elem idx) for each non-empty list into a min-heap; pop, append, push that list's next element.",
    ],
    follow_ups=["Compare the heap with divide-and-conquer merging.", "What if the lists live on disk and don't fit in memory?"],
)

WORD_LADDER = BankQuestion(
    id="word-ladder",
    title="Shortest Word Transformation",
    difficulty="hard",
    topics=["graphs", "bfs", "strings", "shortest path"],
    levels=["mid", "senior", "staff"],
    prompt="""Transform `start` into `target` by changing **one letter at a time**; every intermediate word must be in the dictionary `words` (the target must be too). Return the number of words in the **shortest** transformation sequence, counting `start` and `target`, or `0` if it's impossible. All words have the same length.

**Example**
```
start = "cold", target = "warm"
words = ["cord", "card", "ward", "warm", "worm", "word", "wore"]
output = 5     # cold → cord → card → ward → warm
```""",
    starter_code={
        "python": """def ladder_length(start: str, target: str, words: list[str]) -> int:
    # TODO
    return 0


if __name__ == "__main__":
    tests = [
        ("cold", "warm", ["cord", "card", "ward", "warm", "worm", "word", "wore"], 5),
        ("hit", "cog", ["hot", "dot", "dog", "lot", "log"], 0),
        ("aa", "ab", ["ab"], 2),
    ]
    for start, target, words, expected in tests:
        got = ladder_length(start, target, words)
        print("PASS" if got == expected else "FAIL", got, "expected", expected)
""",
        "javascript": """function ladderLength(start, target, words) {
  // TODO
  return 0;
}

const tests = [
  ["cold", "warm", ["cord", "card", "ward", "warm", "worm", "word", "wore"], 5],
  ["hit", "cog", ["hot", "dot", "dog", "lot", "log"], 0],
  ["aa", "ab", ["ab"], 2],
];
for (const [start, target, words, expected] of tests) {
  const got = ladderLength(start, target, words);
  console.log(got === expected ? "PASS" : "FAIL", got, "expected", expected);
}
""",
        "typescript": """function ladderLength(start: string, target: string, words: string[]): number {
  // TODO
  return 0;
}

const tests: [string, string, string[], number][] = [
  ["cold", "warm", ["cord", "card", "ward", "warm", "worm", "word", "wore"], 5],
  ["hit", "cog", ["hot", "dot", "dog", "lot", "log"], 0],
  ["aa", "ab", ["ab"], 2],
];
for (const [start, target, words, expected] of tests) {
  const got = ladderLength(start, target, words);
  console.log(got === expected ? "PASS" : "FAIL", got, "expected", expected);
}
""",
        "java": """import java.util.*;

class Main {
    static int ladderLength(String start, String target, List<String> words) {
        // TODO
        return 0;
    }

    public static void main(String[] args) {
        String[] starts = {"cold", "hit", "aa"};
        String[] targets = {"warm", "cog", "ab"};
        List<List<String>> dicts = List.of(
            List.of("cord", "card", "ward", "warm", "worm", "word", "wore"),
            List.of("hot", "dot", "dog", "lot", "log"),
            List.of("ab"));
        int[] expected = {5, 0, 2};
        for (int t = 0; t < starts.length; t++) {
            int got = ladderLength(starts[t], targets[t], dicts.get(t));
            System.out.println((got == expected[t] ? "PASS " : "FAIL ") + got + " expected " + expected[t]);
        }
    }
}
""",
        "cpp": CPP_INCLUDES
        + """
using namespace std;

int ladderLength(const string& start, const string& target, const vector<string>& words) {
    // TODO
    return 0;
}

int main() {
    struct Test { string start, target; vector<string> words; int expected; };
    vector<Test> tests = {
        {"cold", "warm", {"cord", "card", "ward", "warm", "worm", "word", "wore"}, 5},
        {"hit", "cog", {"hot", "dot", "dog", "lot", "log"}, 0},
        {"aa", "ab", {"ab"}, 2},
    };
    for (auto& t : tests) {
        int got = ladderLength(t.start, t.target, t.words);
        cout << (got == t.expected ? "PASS " : "FAIL ") << got << " expected " << t.expected << "\\n";
    }
}
""",
        "go": """package main

import "fmt"

func ladderLength(start, target string, words []string) int {
	// TODO
	return 0
}

func main() {
	tests := []struct {
		start, target string
		words         []string
		want          int
	}{
		{"cold", "warm", []string{"cord", "card", "ward", "warm", "worm", "word", "wore"}, 5},
		{"hit", "cog", []string{"hot", "dot", "dog", "lot", "log"}, 0},
		{"aa", "ab", []string{"ab"}, 2},
	}
	for _, t := range tests {
		got := ladderLength(t.start, t.target, t.words)
		status := "FAIL"
		if got == t.want {
			status = "PASS"
		}
		fmt.Println(status, got, "expected", t.want)
	}
}
""",
    },
    expected_approach="BFS from start over implicit graph: neighbours differ by one letter and are in the dictionary set (generate by replacing each position with a-z, or use wildcard buckets). First time target is dequeued gives the shortest length. Bidirectional BFS speeds it up.",
    ideal_time_complexity="O(N · L · 26) with N words of length L",
    ideal_space_complexity="O(N · L)",
    hint_ladder=[
        "Picture each word as a node. When are two nodes connected?",
        "You want the fewest steps in an unweighted graph. Which traversal guarantees that?",
        "BFS from start with a visited set; for each word try all one-letter changes that are in the dictionary; return depth when you reach target.",
    ],
    follow_ups=["How does bidirectional BFS help?", "How would you return the actual sequence of words?"],
)

COURSE_SCHEDULE = BankQuestion(
    id="course-schedule",
    title="Can You Finish Every Course?",
    difficulty="medium",
    topics=["graphs", "topological sort", "cycle detection", "bfs", "dfs"],
    levels=["mid", "senior"],
    prompt="""There are `n` courses labelled `0` to `n - 1`. Each pair `[a, b]` in `prereqs` means course `b` must be taken **before** course `a`. Return `true` if it's possible to take every course, otherwise `false`.

**Example**
```
n = 4, prereqs = [[1, 0], [2, 1], [3, 2]]   → true   (0 → 1 → 2 → 3)
n = 2, prereqs = [[0, 1], [1, 0]]           → false  (each needs the other)
```""",
    starter_code={
        "python": """def can_finish(n: int, prereqs: list[list[int]]) -> bool:
    # TODO
    return False


if __name__ == "__main__":
    tests = [
        (4, [[1, 0], [2, 1], [3, 2]], True),
        (2, [[0, 1], [1, 0]], False),
        (3, [], True),
        (3, [[1, 0], [2, 1], [0, 2]], False),
    ]
    for n, prereqs, expected in tests:
        got = can_finish(n, prereqs)
        print("PASS" if got == expected else "FAIL", got, "expected", expected)
""",
        "javascript": """function canFinish(n, prereqs) {
  // TODO
  return false;
}

const tests = [
  [4, [[1, 0], [2, 1], [3, 2]], true],
  [2, [[0, 1], [1, 0]], false],
  [3, [], true],
  [3, [[1, 0], [2, 1], [0, 2]], false],
];
for (const [n, prereqs, expected] of tests) {
  const got = canFinish(n, prereqs);
  console.log(got === expected ? "PASS" : "FAIL", got, "expected", expected);
}
""",
        "typescript": """function canFinish(n: number, prereqs: number[][]): boolean {
  // TODO
  return false;
}

const tests: [number, number[][], boolean][] = [
  [4, [[1, 0], [2, 1], [3, 2]], true],
  [2, [[0, 1], [1, 0]], false],
  [3, [], true],
  [3, [[1, 0], [2, 1], [0, 2]], false],
];
for (const [n, prereqs, expected] of tests) {
  const got = canFinish(n, prereqs);
  console.log(got === expected ? "PASS" : "FAIL", got, "expected", expected);
}
""",
        "java": """import java.util.*;

class Main {
    static boolean canFinish(int n, int[][] prereqs) {
        // TODO
        return false;
    }

    public static void main(String[] args) {
        int[] ns = {4, 2, 3, 3};
        int[][][] prereqs = {{{1, 0}, {2, 1}, {3, 2}}, {{0, 1}, {1, 0}}, {}, {{1, 0}, {2, 1}, {0, 2}}};
        boolean[] expected = {true, false, true, false};
        for (int t = 0; t < ns.length; t++) {
            boolean got = canFinish(ns[t], prereqs[t]);
            System.out.println((got == expected[t] ? "PASS " : "FAIL ") + got + " expected " + expected[t]);
        }
    }
}
""",
        "cpp": CPP_INCLUDES
        + """
using namespace std;

bool canFinish(int n, const vector<vector<int>>& prereqs) {
    // TODO
    return false;
}

int main() {
    struct Test { int n; vector<vector<int>> prereqs; bool expected; };
    vector<Test> tests = {
        {4, {{1, 0}, {2, 1}, {3, 2}}, true},
        {2, {{0, 1}, {1, 0}}, false},
        {3, {}, true},
        {3, {{1, 0}, {2, 1}, {0, 2}}, false},
    };
    for (auto& t : tests) {
        bool got = canFinish(t.n, t.prereqs);
        cout << (got == t.expected ? "PASS " : "FAIL ") << boolalpha << got << " expected " << t.expected << "\\n";
    }
}
""",
        "go": """package main

import "fmt"

func canFinish(n int, prereqs [][2]int) bool {
	// TODO
	return false
}

func main() {
	tests := []struct {
		n       int
		prereqs [][2]int
		want    bool
	}{
		{4, [][2]int{{1, 0}, {2, 1}, {3, 2}}, true},
		{2, [][2]int{{0, 1}, {1, 0}}, false},
		{3, [][2]int{}, true},
		{3, [][2]int{{1, 0}, {2, 1}, {0, 2}}, false},
	}
	for _, t := range tests {
		got := canFinish(t.n, t.prereqs)
		status := "FAIL"
		if got == t.want {
			status = "PASS"
		}
		fmt.Println(status, got, "expected", t.want)
	}
}
""",
    },
    expected_approach="Build a directed graph b → a and detect a cycle: Kahn's algorithm (repeatedly take courses with in-degree 0; finished if all n are taken) or DFS with three colours.",
    ideal_time_complexity="O(n + p) for p prerequisites",
    ideal_space_complexity="O(n + p)",
    hint_ladder=[
        "Model courses and prerequisites as a graph. What shape makes it impossible to finish?",
        "Which courses can you take right away? What happens to the others once you take those?",
        "Kahn's algorithm: queue in-degree-0 courses, pop and decrement neighbours' in-degrees, count taken; answer is taken == n.",
    ],
    follow_ups=["Return a valid order instead of true/false.", "What if some courses can be taken in parallel each semester — how many semesters minimum?"],
)

WINDOW_MAX = BankQuestion(
    id="window-max",
    title="Sliding Window Maximum",
    difficulty="hard",
    topics=["sliding window", "deque", "monotonic queue", "arrays"],
    levels=["senior", "staff"],
    prompt="""Given an integer array `nums` and a window size `k`, slide the window from left to right one step at a time and return the **maximum** of each window. Aim for linear time.

**Example**
```
nums = [3, 1, -2, 5, 4, 2, 6], k = 3
windows: [3,1,-2] [1,-2,5] [-2,5,4] [5,4,2] [4,2,6]
output = [3, 5, 5, 5, 6]
```""",
    starter_code={
        "python": """def window_max(nums: list[int], k: int) -> list[int]:
    # TODO
    return []


if __name__ == "__main__":
    tests = [
        ([3, 1, -2, 5, 4, 2, 6], 3, [3, 5, 5, 5, 6]),
        ([9, 8, 7], 1, [9, 8, 7]),
        ([1, 2, 3, 4], 4, [4]),
        ([4, 4, 1, 4], 2, [4, 4, 4]),
    ]
    for nums, k, expected in tests:
        got = window_max(nums, k)
        print("PASS" if got == expected else "FAIL", got, "expected", expected)
""",
        "javascript": """function windowMax(nums, k) {
  // TODO
  return [];
}

const tests = [
  [[3, 1, -2, 5, 4, 2, 6], 3, [3, 5, 5, 5, 6]],
  [[9, 8, 7], 1, [9, 8, 7]],
  [[1, 2, 3, 4], 4, [4]],
  [[4, 4, 1, 4], 2, [4, 4, 4]],
];
for (const [nums, k, expected] of tests) {
  const got = windowMax(nums, k);
  console.log(JSON.stringify(got) === JSON.stringify(expected) ? "PASS" : "FAIL", JSON.stringify(got), "expected", JSON.stringify(expected));
}
""",
        "typescript": """function windowMax(nums: number[], k: number): number[] {
  // TODO
  return [];
}

const tests: [number[], number, number[]][] = [
  [[3, 1, -2, 5, 4, 2, 6], 3, [3, 5, 5, 5, 6]],
  [[9, 8, 7], 1, [9, 8, 7]],
  [[1, 2, 3, 4], 4, [4]],
  [[4, 4, 1, 4], 2, [4, 4, 4]],
];
for (const [nums, k, expected] of tests) {
  const got = windowMax(nums, k);
  console.log(JSON.stringify(got) === JSON.stringify(expected) ? "PASS" : "FAIL", JSON.stringify(got), "expected", JSON.stringify(expected));
}
""",
        "java": """import java.util.*;

class Main {
    static int[] windowMax(int[] nums, int k) {
        // TODO
        return new int[0];
    }

    public static void main(String[] args) {
        int[][] nums = {{3, 1, -2, 5, 4, 2, 6}, {9, 8, 7}, {1, 2, 3, 4}, {4, 4, 1, 4}};
        int[] ks = {3, 1, 4, 2};
        String[] expected = {"[3, 5, 5, 5, 6]", "[9, 8, 7]", "[4]", "[4, 4, 4]"};
        for (int t = 0; t < ks.length; t++) {
            String got = Arrays.toString(windowMax(nums[t], ks[t]));
            System.out.println((got.equals(expected[t]) ? "PASS " : "FAIL ") + got + " expected " + expected[t]);
        }
    }
}
""",
        "cpp": CPP_INCLUDES
        + """
using namespace std;

vector<int> windowMax(const vector<int>& nums, int k) {
    // TODO
    return {};
}

int main() {
    struct Test { vector<int> nums; int k; vector<int> expected; };
    vector<Test> tests = {
        {{3, 1, -2, 5, 4, 2, 6}, 3, {3, 5, 5, 5, 6}},
        {{9, 8, 7}, 1, {9, 8, 7}},
        {{1, 2, 3, 4}, 4, {4}},
        {{4, 4, 1, 4}, 2, {4, 4, 4}},
    };
    for (auto& t : tests) {
        cout << (windowMax(t.nums, t.k) == t.expected ? "PASS" : "FAIL") << "\\n";
    }
}
""",
        "go": """package main

import (
	"fmt"
	"reflect"
)

func windowMax(nums []int, k int) []int {
	// TODO
	return []int{}
}

func main() {
	tests := []struct {
		nums []int
		k    int
		want []int
	}{
		{[]int{3, 1, -2, 5, 4, 2, 6}, 3, []int{3, 5, 5, 5, 6}},
		{[]int{9, 8, 7}, 1, []int{9, 8, 7}},
		{[]int{1, 2, 3, 4}, 4, []int{4}},
		{[]int{4, 4, 1, 4}, 2, []int{4, 4, 4}},
	}
	for _, t := range tests {
		got, want := windowMax(t.nums, t.k), t.want
"""
        + _go_check().replace("\n\t", "\n\t\t")
        + """
		fmt.Println(status, got, "expected", want)
	}
}
""",
    },
    expected_approach="Monotonic deque of indices with decreasing values: pop from the back while the new value is ≥ the back's value, pop the front when it leaves the window, and the front is each window's maximum.",
    ideal_time_complexity="O(n)",
    ideal_space_complexity="O(k)",
    hint_ladder=[
        "What does the brute force cost? Which work is repeated between neighbouring windows?",
        "If a new number is bigger than an older one, can the older one ever be a window maximum again?",
        "Keep a deque of indices with decreasing values; drop smaller ones from the back, expired ones from the front; front is the max.",
    ],
    follow_ups=["How would you handle a stream with no end?", "Can you solve sliding-window minimum and maximum together?"],
)

MORE_QUESTIONS = [LRU_CACHE, TOP_K_FREQUENT, COUNT_ISLANDS, MERGE_SORTED, WORD_LADDER, COURSE_SCHEDULE, WINDOW_MAX]
