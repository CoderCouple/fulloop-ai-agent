"""Curated coding question bank.

Seeded from preptor-react-frontend's QuestionBank.ts (merge interval, phone letters, meeting
rooms) plus classic warm-ups. Starter code follows the preptor convention: a `main` that runs a
few test cases so "Run" shows actual vs expected output.
"""

from __future__ import annotations

from dataclasses import dataclass, field


@dataclass(frozen=True)
class BankQuestion:
    id: str
    title: str
    difficulty: str  # easy | medium | hard
    topics: list[str]
    levels: list[str]  # junior | mid | senior | staff
    prompt: str  # markdown shown to the candidate (with examples)
    starter_code: dict[str, str]
    expected_approach: str
    ideal_time_complexity: str
    ideal_space_complexity: str
    hint_ladder: list[str]
    follow_ups: list[str]
    reference_solution: str = ""
    warmups: list[str] = field(default_factory=list)


MERGE_INTERVAL = BankQuestion(
    id="merge-interval",
    title="Merge Interval Into Sorted Intervals",
    difficulty="medium",
    topics=["intervals", "arrays", "sorting"],
    levels=["junior", "mid", "senior"],
    warmups=[
        "Given two inclusive ranges [start, end], write a function that tells whether they intersect.",
        "Given two intersecting ranges, merge them into a single continuous range.",
    ],
    prompt="""Given a list of **sorted, non-intersecting** intervals and a new interval, merge the new interval in so that the result is still sorted and non-intersecting. Intervals are inclusive: `[start, end]`.

**Example**
```
existing = [[1, 2], [3, 5], [6, 7], [8, 10], [12, 16]]
new      = [4, 9]
output   = [[1, 2], [3, 10], [12, 16]]
```""",
    starter_code={
        "python": """def merge_interval(existing: list[list[int]], new: list[int]) -> list[list[int]]:
    # TODO
    return existing


if __name__ == "__main__":
    tests = [
        ([[1, 3], [6, 9]], [2, 5], [[1, 5], [6, 9]]),
        ([[1, 2], [3, 5], [6, 7], [8, 10], [12, 16]], [4, 9], [[1, 2], [3, 10], [12, 16]]),
        ([[1, 5], [10, 15], [20, 25]], [12, 22], [[1, 5], [10, 25]]),
    ]
    for existing, new, expected in tests:
        got = merge_interval([list(i) for i in existing], new)
        print("PASS" if got == expected else "FAIL", got, "expected", expected)
""",
        "javascript": """function mergeInterval(existing, newInterval) {
  // TODO
  return existing;
}

const tests = [
  [[[1, 3], [6, 9]], [2, 5], [[1, 5], [6, 9]]],
  [[[1, 2], [3, 5], [6, 7], [8, 10], [12, 16]], [4, 9], [[1, 2], [3, 10], [12, 16]]],
  [[[1, 5], [10, 15], [20, 25]], [12, 22], [[1, 5], [10, 25]]],
];
for (const [existing, n, expected] of tests) {
  const got = mergeInterval(existing.map((i) => [...i]), n);
  console.log(JSON.stringify(got) === JSON.stringify(expected) ? "PASS" : "FAIL", JSON.stringify(got), "expected", JSON.stringify(expected));
}
""",
        "typescript": """function mergeInterval(existing: number[][], newInterval: number[]): number[][] {
  // TODO
  return existing;
}

const tests: [number[][], number[], number[][]][] = [
  [[[1, 3], [6, 9]], [2, 5], [[1, 5], [6, 9]]],
  [[[1, 2], [3, 5], [6, 7], [8, 10], [12, 16]], [4, 9], [[1, 2], [3, 10], [12, 16]]],
  [[[1, 5], [10, 15], [20, 25]], [12, 22], [[1, 5], [10, 25]]],
];
for (const [existing, n, expected] of tests) {
  const got = mergeInterval(existing.map((i) => [...i]), n);
  console.log(JSON.stringify(got) === JSON.stringify(expected) ? "PASS" : "FAIL", JSON.stringify(got), "expected", JSON.stringify(expected));
}
""",
        "java": """import java.util.*;

class Main {
    static List<int[]> mergeInterval(List<int[]> existing, int[] newInterval) {
        // TODO
        return existing;
    }

    static String show(List<int[]> l) {
        StringBuilder sb = new StringBuilder("[");
        for (int i = 0; i < l.size(); i++) sb.append(i > 0 ? ", " : "").append(Arrays.toString(l.get(i)));
        return sb.append("]").toString();
    }

    public static void main(String[] args) {
        int[][][] existing = {{{1, 3}, {6, 9}}, {{1, 2}, {3, 5}, {6, 7}, {8, 10}, {12, 16}}, {{1, 5}, {10, 15}, {20, 25}}};
        int[][] news = {{2, 5}, {4, 9}, {12, 22}};
        String[] expected = {"[[1, 5], [6, 9]]", "[[1, 2], [3, 10], [12, 16]]", "[[1, 5], [10, 25]]"};
        for (int t = 0; t < news.length; t++) {
            String got = show(mergeInterval(new ArrayList<>(Arrays.asList(existing[t])), news[t]));
            System.out.println((got.equals(expected[t]) ? "PASS " : "FAIL ") + got + " expected " + expected[t]);
        }
    }
}
""",
        "cpp": """#include <algorithm>
#include <iostream>
#include <list>
#include <map>
#include <queue>
#include <set>
#include <string>
#include <tuple>
#include <unordered_map>
#include <unordered_set>
#include <utility>
#include <vector>
using namespace std;

vector<pair<int,int>> mergeInterval(vector<pair<int,int>> existing, pair<int,int> newInterval) {
    // TODO
    return existing;
}

string show(const vector<pair<int,int>>& v) {
    string s = "[";
    for (size_t i = 0; i < v.size(); i++) s += (i ? ", " : "") + string("[") + to_string(v[i].first) + ", " + to_string(v[i].second) + "]";
    return s + "]";
}

int main() {
    vector<vector<pair<int,int>>> existing = {{{1,3},{6,9}}, {{1,2},{3,5},{6,7},{8,10},{12,16}}, {{1,5},{10,15},{20,25}}};
    vector<pair<int,int>> news = {{2,5},{4,9},{12,22}};
    vector<string> expected = {"[[1, 5], [6, 9]]", "[[1, 2], [3, 10], [12, 16]]", "[[1, 5], [10, 25]]"};
    for (size_t t = 0; t < news.size(); t++) {
        string got = show(mergeInterval(existing[t], news[t]));
        cout << (got == expected[t] ? "PASS " : "FAIL ") << got << " expected " << expected[t] << "\\n";
    }
}
""",
        "go": """package main

import "fmt"

func mergeInterval(existing [][2]int, n [2]int) [][2]int {
	// TODO
	return existing
}

func main() {
	existing := [][][2]int{{{1, 3}, {6, 9}}, {{1, 2}, {3, 5}, {6, 7}, {8, 10}, {12, 16}}, {{1, 5}, {10, 15}, {20, 25}}}
	news := [][2]int{{2, 5}, {4, 9}, {12, 22}}
	expected := []string{"[[1 5] [6 9]]", "[[1 2] [3 10] [12 16]]", "[[1 5] [10 25]]"}
	for t := range news {
		got := fmt.Sprint(mergeInterval(existing[t], news[t]))
		status := "FAIL"
		if got == expected[t] {
			status = "PASS"
		}
		fmt.Println(status, got, "expected", expected[t])
	}
}
""",
    },
    expected_approach="Single pass: copy intervals ending before the new one, merge all overlapping ones by taking min start / max end, then copy the rest. Binary search can locate the overlap range.",
    ideal_time_complexity="O(n)",
    ideal_space_complexity="O(n) output (O(1) extra in-place)",
    hint_ladder=[
        "What does it mean for two inclusive intervals to overlap? Can you write that check first?",
        "Because the list is sorted, the intervals that overlap the new one form a contiguous block. How would you find its start and end?",
        "Walk once: append intervals that end before new.start, merge while interval.start <= new.end (take min start, max end), then append the rest.",
    ],
    follow_ups=["Can you make it O(n) time and O(1) extra space?", "How would you find the overlap range with binary search?"],
)

PHONE_LETTERS = BankQuestion(
    id="phone-letters",
    title="Phone Number Letter Combinations",
    difficulty="medium",
    topics=["recursion", "backtracking", "strings"],
    levels=["junior", "mid", "senior"],
    prompt="""Given a mapping from digits to letters (like a phone keypad) and a string of digits, return **all** possible letter combinations the digits could represent, in keypad order.

```
2 → abc   3 → def   4 → ghi   5 → jkl
6 → mno   7 → pqrs  8 → tuv   9 → wxyz
```

**Example**
```
digits = "23"
output = ["ad","ae","af","bd","be","bf","cd","ce","cf"]
```""",
    starter_code={
        "python": """KEYPAD = {"2": "abc", "3": "def", "4": "ghi", "5": "jkl", "6": "mno", "7": "pqrs", "8": "tuv", "9": "wxyz"}


def letter_combinations(digits: str) -> list[str]:
    # TODO
    return []


if __name__ == "__main__":
    tests = [
        ("23", ["ad", "ae", "af", "bd", "be", "bf", "cd", "ce", "cf"]),
        ("78", ["pt", "pu", "pv", "qt", "qu", "qv", "rt", "ru", "rv", "st", "su", "sv"]),
        ("", []),
    ]
    for digits, expected in tests:
        got = letter_combinations(digits)
        print("PASS" if got == expected else "FAIL", digits, got)
""",
        "javascript": """const KEYPAD = { 2: "abc", 3: "def", 4: "ghi", 5: "jkl", 6: "mno", 7: "pqrs", 8: "tuv", 9: "wxyz" };

function letterCombinations(digits) {
  // TODO
  return [];
}

const tests = [
  ["23", ["ad", "ae", "af", "bd", "be", "bf", "cd", "ce", "cf"]],
  ["78", ["pt", "pu", "pv", "qt", "qu", "qv", "rt", "ru", "rv", "st", "su", "sv"]],
  ["", []],
];
for (const [d, expected] of tests) {
  const got = letterCombinations(d);
  console.log(JSON.stringify(got) === JSON.stringify(expected) ? "PASS" : "FAIL", d, JSON.stringify(got));
}
""",
        "typescript": """const KEYPAD: Record<string, string> = { "2": "abc", "3": "def", "4": "ghi", "5": "jkl", "6": "mno", "7": "pqrs", "8": "tuv", "9": "wxyz" };

function letterCombinations(digits: string): string[] {
  // TODO
  return [];
}

const tests: [string, string[]][] = [
  ["23", ["ad", "ae", "af", "bd", "be", "bf", "cd", "ce", "cf"]],
  ["78", ["pt", "pu", "pv", "qt", "qu", "qv", "rt", "ru", "rv", "st", "su", "sv"]],
  ["", []],
];
for (const [d, expected] of tests) {
  const got = letterCombinations(d);
  console.log(JSON.stringify(got) === JSON.stringify(expected) ? "PASS" : "FAIL", d, JSON.stringify(got));
}
""",
        "java": """import java.util.*;

class Main {
    static final String[] KEYPAD = {"", "", "abc", "def", "ghi", "jkl", "mno", "pqrs", "tuv", "wxyz"};

    static List<String> letterCombinations(String digits) {
        // TODO
        return new ArrayList<>();
    }

    public static void main(String[] args) {
        String[] inputs = {"23", "78", ""};
        String[] expected = {"[ad, ae, af, bd, be, bf, cd, ce, cf]", "[pt, pu, pv, qt, qu, qv, rt, ru, rv, st, su, sv]", "[]"};
        for (int t = 0; t < inputs.length; t++) {
            String got = letterCombinations(inputs[t]).toString();
            System.out.println((got.equals(expected[t]) ? "PASS " : "FAIL ") + inputs[t] + " " + got);
        }
    }
}
""",
        "cpp": """#include <algorithm>
#include <iostream>
#include <list>
#include <map>
#include <queue>
#include <set>
#include <string>
#include <tuple>
#include <unordered_map>
#include <unordered_set>
#include <utility>
#include <vector>
using namespace std;

const vector<string> KEYPAD = {"", "", "abc", "def", "ghi", "jkl", "mno", "pqrs", "tuv", "wxyz"};

vector<string> letterCombinations(const string& digits) {
    // TODO
    return {};
}

int main() {
    vector<pair<string, vector<string>>> tests = {
        {"23", {"ad","ae","af","bd","be","bf","cd","ce","cf"}},
        {"78", {"pt","pu","pv","qt","qu","qv","rt","ru","rv","st","su","sv"}},
        {"", {}},
    };
    for (auto& [d, expected] : tests) {
        auto got = letterCombinations(d);
        cout << (got == expected ? "PASS " : "FAIL ") << d << " (" << got.size() << " combinations)\\n";
    }
}
""",
        "go": """package main

import (
	"fmt"
	"reflect"
)

var keypad = map[byte]string{'2': "abc", '3': "def", '4': "ghi", '5': "jkl", '6': "mno", '7': "pqrs", '8': "tuv", '9': "wxyz"}

func letterCombinations(digits string) []string {
	// TODO
	return []string{}
}

func main() {
	tests := []struct {
		in   string
		want []string
	}{
		{"23", []string{"ad", "ae", "af", "bd", "be", "bf", "cd", "ce", "cf"}},
		{"78", []string{"pt", "pu", "pv", "qt", "qu", "qv", "rt", "ru", "rv", "st", "su", "sv"}},
		{"", []string{}},
	}
	for _, t := range tests {
		got := letterCombinations(t.in)
		status := "FAIL"
		if reflect.DeepEqual(got, t.want) {
			status = "PASS"
		}
		fmt.Println(status, t.in, got)
	}
}
""",
    },
    expected_approach="Backtracking / DFS over digit positions building a prefix, or iterative BFS expanding combinations digit by digit. Empty input returns an empty list.",
    ideal_time_complexity="O(4^n · n)",
    ideal_space_complexity="O(n) recursion (excluding output)",
    hint_ladder=[
        "How many combinations are there for one digit? For two digits?",
        "Think of building the answer one position at a time. What do you need to remember as you go deeper?",
        "Recursive helper(index, prefix): if index == len(digits) record prefix; else loop over the letters of digits[index] and recurse with prefix + letter.",
    ],
    follow_ups=["Discuss the time and space complexity.", "How would you return the combinations lazily (as an iterator)?"],
)

MEETING_ROOMS = BankQuestion(
    id="meeting-rooms",
    title="Minimum Number of Meeting Rooms",
    difficulty="medium",
    topics=["intervals", "heap", "sorting", "sweep line"],
    levels=["mid", "senior", "staff"],
    prompt="""Given an array of meeting time intervals `[start, end)` (a meeting ending at time `t` frees its room for a meeting starting at `t`), return the **minimum number of conference rooms** needed so no two meetings in the same room overlap.

**Example**
```
input  = [[0, 30], [5, 10], [15, 20]]
output = 2
```""",
    starter_code={
        "python": """def min_meeting_rooms(intervals: list[list[int]]) -> int:
    # TODO
    return 0


if __name__ == "__main__":
    tests = [
        ([[0, 30], [5, 10], [15, 20]], 2),
        ([[10, 15], [20, 30], [5, 10], [0, 5]], 1),
        ([[1, 5], [2, 6], [3, 7], [8, 10], [15, 20]], 3),
    ]
    for intervals, expected in tests:
        got = min_meeting_rooms(intervals)
        print("PASS" if got == expected else "FAIL", got, "expected", expected)
""",
        "javascript": """function minMeetingRooms(intervals) {
  // TODO
  return 0;
}

const tests = [
  [[[0, 30], [5, 10], [15, 20]], 2],
  [[[10, 15], [20, 30], [5, 10], [0, 5]], 1],
  [[[1, 5], [2, 6], [3, 7], [8, 10], [15, 20]], 3],
];
for (const [intervals, expected] of tests) {
  const got = minMeetingRooms(intervals);
  console.log(got === expected ? "PASS" : "FAIL", got, "expected", expected);
}
""",
        "typescript": """function minMeetingRooms(intervals: number[][]): number {
  // TODO
  return 0;
}

const tests: [number[][], number][] = [
  [[[0, 30], [5, 10], [15, 20]], 2],
  [[[10, 15], [20, 30], [5, 10], [0, 5]], 1],
  [[[1, 5], [2, 6], [3, 7], [8, 10], [15, 20]], 3],
];
for (const [intervals, expected] of tests) {
  const got = minMeetingRooms(intervals);
  console.log(got === expected ? "PASS" : "FAIL", got, "expected", expected);
}
""",
        "java": """import java.util.*;

class Main {
    static int minMeetingRooms(int[][] intervals) {
        // TODO
        return 0;
    }

    public static void main(String[] args) {
        int[][][] tests = {{{0, 30}, {5, 10}, {15, 20}}, {{10, 15}, {20, 30}, {5, 10}, {0, 5}}, {{1, 5}, {2, 6}, {3, 7}, {8, 10}, {15, 20}}};
        int[] expected = {2, 1, 3};
        for (int t = 0; t < tests.length; t++) {
            int got = minMeetingRooms(tests[t]);
            System.out.println((got == expected[t] ? "PASS " : "FAIL ") + got + " expected " + expected[t]);
        }
    }
}
""",
        "cpp": """#include <algorithm>
#include <iostream>
#include <list>
#include <map>
#include <queue>
#include <set>
#include <string>
#include <tuple>
#include <unordered_map>
#include <unordered_set>
#include <utility>
#include <vector>
using namespace std;

int minMeetingRooms(vector<vector<int>> intervals) {
    // TODO
    return 0;
}

int main() {
    vector<pair<vector<vector<int>>, int>> tests = {
        {{{0,30},{5,10},{15,20}}, 2},
        {{{10,15},{20,30},{5,10},{0,5}}, 1},
        {{{1,5},{2,6},{3,7},{8,10},{15,20}}, 3},
    };
    for (auto& [in, expected] : tests) {
        int got = minMeetingRooms(in);
        cout << (got == expected ? "PASS " : "FAIL ") << got << " expected " << expected << "\\n";
    }
}
""",
        "go": """package main

import "fmt"

func minMeetingRooms(intervals [][2]int) int {
	// TODO
	return 0
}

func main() {
	tests := []struct {
		in   [][2]int
		want int
	}{
		{[][2]int{{0, 30}, {5, 10}, {15, 20}}, 2},
		{[][2]int{{10, 15}, {20, 30}, {5, 10}, {0, 5}}, 1},
		{[][2]int{{1, 5}, {2, 6}, {3, 7}, {8, 10}, {15, 20}}, 3},
	}
	for _, t := range tests {
		got := minMeetingRooms(t.in)
		status := "FAIL"
		if got == t.want {
			status = "PASS"
		}
		fmt.Println(status, got, "expected", t.want)
	}
}
""",
    },
    expected_approach="Sort by start and keep a min-heap of end times (pop when the earliest end <= current start), or sweep line over sorted starts and ends with two pointers. Answer is the max concurrent meetings.",
    ideal_time_complexity="O(n log n)",
    ideal_space_complexity="O(n)",
    hint_ladder=[
        "At any moment, how many rooms are in use? What is the answer in terms of that number?",
        "If you process meetings by start time, what do you need to know about rooms that are currently busy?",
        "Sort by start; keep a min-heap of end times; for each meeting pop ends <= start, push its end; answer = max heap size.",
    ],
    follow_ups=["Explain why your solution is correct.", "Can you do it without a heap (two sorted arrays)?"],
)

TWO_SUM = BankQuestion(
    id="two-sum",
    title="Pair With Target Sum",
    difficulty="easy",
    topics=["arrays", "hash map"],
    levels=["junior", "mid"],
    prompt="""Given an array of integers `nums` and an integer `target`, return the **indices** of the two numbers that add up to `target`, as `[i, j]` with `i < j`. Exactly one solution exists; you may not use the same element twice.

**Example**
```
nums = [2, 7, 11, 15], target = 9
output = [0, 1]
```""",
    starter_code={
        "python": """def pair_with_sum(nums: list[int], target: int) -> list[int]:
    # TODO
    return []


if __name__ == "__main__":
    tests = [([2, 7, 11, 15], 9, [0, 1]), ([3, 2, 4], 6, [1, 2]), ([3, 3], 6, [0, 1])]
    for nums, target, expected in tests:
        got = pair_with_sum(nums, target)
        print("PASS" if got == expected else "FAIL", got, "expected", expected)
""",
        "javascript": """function pairWithSum(nums, target) {
  // TODO
  return [];
}

const tests = [[[2, 7, 11, 15], 9, [0, 1]], [[3, 2, 4], 6, [1, 2]], [[3, 3], 6, [0, 1]]];
for (const [nums, target, expected] of tests) {
  const got = pairWithSum(nums, target);
  console.log(JSON.stringify(got) === JSON.stringify(expected) ? "PASS" : "FAIL", JSON.stringify(got), "expected", JSON.stringify(expected));
}
""",
        "typescript": """function pairWithSum(nums: number[], target: number): number[] {
  // TODO
  return [];
}

const tests: [number[], number, number[]][] = [[[2, 7, 11, 15], 9, [0, 1]], [[3, 2, 4], 6, [1, 2]], [[3, 3], 6, [0, 1]]];
for (const [nums, target, expected] of tests) {
  const got = pairWithSum(nums, target);
  console.log(JSON.stringify(got) === JSON.stringify(expected) ? "PASS" : "FAIL", JSON.stringify(got), "expected", JSON.stringify(expected));
}
""",
        "java": """import java.util.*;

class Main {
    static int[] pairWithSum(int[] nums, int target) {
        // TODO
        return new int[0];
    }

    public static void main(String[] args) {
        int[][] nums = {{2, 7, 11, 15}, {3, 2, 4}, {3, 3}};
        int[] targets = {9, 6, 6};
        String[] expected = {"[0, 1]", "[1, 2]", "[0, 1]"};
        for (int t = 0; t < nums.length; t++) {
            String got = Arrays.toString(pairWithSum(nums[t], targets[t]));
            System.out.println((got.equals(expected[t]) ? "PASS " : "FAIL ") + got + " expected " + expected[t]);
        }
    }
}
""",
        "cpp": """#include <algorithm>
#include <iostream>
#include <list>
#include <map>
#include <queue>
#include <set>
#include <string>
#include <tuple>
#include <unordered_map>
#include <unordered_set>
#include <utility>
#include <vector>
using namespace std;

vector<int> pairWithSum(const vector<int>& nums, int target) {
    // TODO
    return {};
}

int main() {
    vector<tuple<vector<int>, int, vector<int>>> tests = {{{2,7,11,15}, 9, {0,1}}, {{3,2,4}, 6, {1,2}}, {{3,3}, 6, {0,1}}};
    for (auto& [nums, target, expected] : tests) {
        auto got = pairWithSum(nums, target);
        cout << (got == expected ? "PASS" : "FAIL") << "\\n";
    }
}
""",
        "go": """package main

import (
	"fmt"
	"reflect"
)

func pairWithSum(nums []int, target int) []int {
	// TODO
	return []int{}
}

func main() {
	tests := []struct {
		nums   []int
		target int
		want   []int
	}{
		{[]int{2, 7, 11, 15}, 9, []int{0, 1}},
		{[]int{3, 2, 4}, 6, []int{1, 2}},
		{[]int{3, 3}, 6, []int{0, 1}},
	}
	for _, t := range tests {
		got := pairWithSum(t.nums, t.target)
		status := "FAIL"
		if reflect.DeepEqual(got, t.want) {
			status = "PASS"
		}
		fmt.Println(status, got, "expected", t.want)
	}
}
""",
    },
    expected_approach="One pass with a hash map from value to index: for each x, check whether target - x was seen.",
    ideal_time_complexity="O(n)",
    ideal_space_complexity="O(n)",
    hint_ladder=[
        "What is the brute-force approach and its complexity?",
        "For each number x, what other value do you need to have seen already?",
        "Keep a map value → index; for each i, if target - nums[i] is in the map, return [map[...], i]; otherwise store nums[i].",
    ],
    follow_ups=["What if the array is sorted — can you use O(1) extra space?", "What if there can be many pairs?"],
)

VALID_BRACKETS = BankQuestion(
    id="valid-brackets",
    title="Balanced Brackets",
    difficulty="easy",
    topics=["stack", "strings"],
    levels=["junior", "mid"],
    prompt="""Given a string containing only `()[]{}`, return `true` if every bracket is closed by the same type of bracket in the correct order.

**Example**
```
"([]{})" → true
"([)]"   → false
```""",
    starter_code={
        "python": """def is_balanced(s: str) -> bool:
    # TODO
    return False


if __name__ == "__main__":
    tests = [("([]{})", True), ("([)]", False), ("", True), ("((", False), ("{[()()]}", True)]
    for s, expected in tests:
        got = is_balanced(s)
        print("PASS" if got == expected else "FAIL", repr(s), got)
""",
        "javascript": """function isBalanced(s) {
  // TODO
  return false;
}

const tests = [["([]{})", true], ["([)]", false], ["", true], ["((", false], ["{[()()]}", true]];
for (const [s, expected] of tests) {
  const got = isBalanced(s);
  console.log(got === expected ? "PASS" : "FAIL", JSON.stringify(s), got);
}
""",
        "typescript": """function isBalanced(s: string): boolean {
  // TODO
  return false;
}

const tests: [string, boolean][] = [["([]{})", true], ["([)]", false], ["", true], ["((", false], ["{[()()]}", true]];
for (const [s, expected] of tests) {
  const got = isBalanced(s);
  console.log(got === expected ? "PASS" : "FAIL", JSON.stringify(s), got);
}
""",
        "java": """import java.util.*;

class Main {
    static boolean isBalanced(String s) {
        // TODO
        return false;
    }

    public static void main(String[] args) {
        String[] inputs = {"([]{})", "([)]", "", "((", "{[()()]}"};
        boolean[] expected = {true, false, true, false, true};
        for (int t = 0; t < inputs.length; t++) {
            boolean got = isBalanced(inputs[t]);
            System.out.println((got == expected[t] ? "PASS " : "FAIL ") + "\\"" + inputs[t] + "\\" " + got);
        }
    }
}
""",
        "cpp": """#include <algorithm>
#include <iostream>
#include <list>
#include <map>
#include <queue>
#include <set>
#include <string>
#include <tuple>
#include <unordered_map>
#include <unordered_set>
#include <utility>
#include <vector>
using namespace std;

bool isBalanced(const string& s) {
    // TODO
    return false;
}

int main() {
    vector<pair<string, bool>> tests = {{"([]{})", true}, {"([)]", false}, {"", true}, {"((", false}, {"{[()()]}", true}};
    for (auto& [s, expected] : tests) {
        bool got = isBalanced(s);
        cout << (got == expected ? "PASS " : "FAIL ") << '"' << s << '"' << " " << boolalpha << got << "\\n";
    }
}
""",
        "go": """package main

import "fmt"

func isBalanced(s string) bool {
	// TODO
	return false
}

func main() {
	tests := []struct {
		in   string
		want bool
	}{{"([]{})", true}, {"([)]", false}, {"", true}, {"((", false}, {"{[()()]}", true}}
	for _, t := range tests {
		got := isBalanced(t.in)
		status := "FAIL"
		if got == t.want {
			status = "PASS"
		}
		fmt.Printf("%s %q %v\\n", status, t.in, got)
	}
}
""",
    },
    expected_approach="Stack: push opening brackets; on a closing bracket the stack top must be its matching opener; the stack must be empty at the end.",
    ideal_time_complexity="O(n)",
    ideal_space_complexity="O(n)",
    hint_ladder=[
        "When you see a closing bracket, which opening bracket must it match?",
        "Which data structure gives you the most recent unmatched opening bracket?",
        "Use a stack; push openers; on a closer, pop and compare; finally check the stack is empty.",
    ],
    follow_ups=["How would you report the index of the first error?", "What if the string also contains other characters?"],
)

def _all_questions() -> list[BankQuestion]:
    from .question_bank_more import MORE_QUESTIONS  # imported lazily: that module imports BankQuestion from here

    return [TWO_SUM, VALID_BRACKETS, MERGE_INTERVAL, PHONE_LETTERS, MEETING_ROOMS, *MORE_QUESTIONS]


QUESTIONS: dict[str, BankQuestion] = {q.id: q for q in _all_questions()}


def pick_questions(
    level: str, focus: str | None, count: int, preferred_id: str | None = None, favoured: list[str] | None = None
) -> list[BankQuestion]:
    """Choose `count` bank questions for a level, preferring `favoured` ids (company sets), then focus matches."""
    chosen: list[BankQuestion] = []
    if preferred_id and preferred_id in QUESTIONS:
        chosen.append(QUESTIONS[preferred_id])
    words = {w.strip(",. ").lower() for w in (focus or "").split()} - {""}

    favour = set(favoured or [])

    def rank(q: BankQuestion) -> tuple[int, int, int]:
        topic_hit = sum(1 for t in q.topics if any(w in t for w in words))
        return (-(level in q.levels), -(q.id in favour), -topic_hit)

    for q in sorted(QUESTIONS.values(), key=rank):
        if len(chosen) >= count:
            break
        if q not in chosen:
            chosen.append(q)
    return chosen
