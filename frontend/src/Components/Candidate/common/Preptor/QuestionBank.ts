export class Question {
    public name: string;
    public warmup: string[];
    public warmupAnswers: string[];
    public question: string;
    public starterCode: string;
    public example: string;
    public answer: string;
    public followup: string;
    public difficulty: string;
    public testcases: string;
    public testcaseAnswers: string;

    constructor (){
        this.name = "";
        this.warmup = [];
        this.warmupAnswers = [];
        this.question = "";
        this.starterCode = "";
        this.example = "";
        this.answer = "";
        this.followup = "";
        this.difficulty = "";
        this.testcases = "";
        this.testcaseAnswers = "";
    }
}

let QUESTIONS: Question[] = [];
let q = new Question();

q.name = "Merge Interval Into Array";
q.warmup = [" Given 2 interval ranges, create a function to tell me if these ranges intersect. Both start and end are inclusive: [start, end]", "Given 2 interval ranges that intersect, now create a function to merge the 2 ranges into a single continuous range."];
q.warmupAnswers = [`bool intersect(FBRange a, FBRange b) {
 return a.second >= b.first && b.second >= a.first;
}`,
`FBRange merge(FBRange a, FBRange b) {
 FBRange newInterval;
 newInterval.first = min(a.first, b.first);
 newInterval.second = max(a.second, b.second);
 return newInterval;
}`];
q.difficulty = "easy/medium";
q.question = `Create a function to merge a new interval into a group of sorted, non‑
intersecting intervals. After the merge, all intervals should remain non‑intersecting. You are
given the function definition below.
`;
q.example = `Input:
    Existing intervals: [[1, 2], [3, 5], [6, 7], [8, 10], [12, 16]]
    New interval: [4, 9]
    
Output:
    Merged intervals: [[1, 2], [3, 10], [12, 16]]`;
q.starterCode = `void merge(vector<FBRange> & existing, FBRange newInterval);`;
q.answer = `void merge(std::map<FBRange> & existing, FBRange newInterval) {
 int rbegin = std::upper_bound(existing.begin(), existing.end(), FBRan
 int rend = std::lower_bound(existing.begin(), existing.end(), FBRange
 for (int i = rbegin; i >= rend; --i) {
 if (intersect(existing[i], newInterval) {
 newInterval = merge(existing[i], newInterval);
 intersect.erase(i);
 }
 }
 existing.insert(rend, newInterval);
}`;
q.testcases = `["Existing Intervals: [[1, 3], [6, 9]]
New Interval: [2, 5]","Existing Intervals: [[1, 2], [3, 5], [6, 7], [8, 10], [12, 16]]
New Interval: [4, 9]","Existing Intervals: [[1, 5], [10, 15], [20, 25]]
New Interval: [12, 22]"]`;
q.testcaseAnswers = `["[[1, 5], [6, 9]]", "[[1, 2], [3, 10], [12, 16]]", "[[1, 5], [10, 25]]"]`;
q.followup = "How do I make this O(n) runtime and O(1) space?";


QUESTIONS.push(q);

//------------------------------------
q = new Question();

q.name = "Phone Number To String";
q.difficulty = "medium";
q.question = "Given a mapping from digits to list of letters and a string of digits of arbitrary length, determine all possible ways to replace the digits with corresponding letters from the map.";
q.example = `Mapping = {
 '1' → ['A', 'B', 'C'],
 '2' → ['D', 'E', 'F'],
 ...
 '0' → ['X', 'Y', 'Z'],
}

Input String = “12”

Expected Output = [“AD”, “AE”, “AF”, “BD”, “BE”, “BF”, “CD”, “CE”, “CF”]`;
q.answer = 
`def phone_permute(digits, sofar = ''):
    if len(digits) == 0:
        print sofar
    else:
        for letter in d[digits[0]]:
            phone_permute(digits[1:], sofar + letter)`;
q.followup = "Discuss the complexity of your code.";
q.testcases = `["Mapping = {
    '2' → ['a', 'b', 'c'],
    '3' → ['d', 'e', 'f'],
    '4' → ['g', 'h', 'i'],
    '5' → ['j', 'k', 'l'],
    '6' → ['m', 'n', 'o'],
    '7' → ['p', 'q', 'r', 's'],
    '8' → ['t', 'u', 'v'],
    '9' → ['w', 'x', 'y', 'z']
}
Input String = 23",
"Mapping = {
    '2' → ['a', 'b', 'c'],
    '3' → ['d', 'e', 'f'],
    '4' → ['g', 'h', 'i'],
    '5' → ['j', 'k', 'l'],
    '6' → ['m', 'n', 'o'],
    '7' → ['p', 'q', 'r', 's'],
    '8' → ['t', 'u', 'v'],
    '9' → ['w', 'x', 'y', 'z']
}
Input String = 78",
"Mapping = {
    '2' → ['a', 'b', 'c'],
    '3' → ['d', 'e', 'f'],
    '4' → ['g', 'h', 'i'],
    '5' → ['j', 'k', 'l'],
    '6' → ['m', 'n', 'o'],
    '7' → ['p', 'q', 'r', 's'],
    '8' → ['t', 'u', 'v'],
    '9' → ['w', 'x', 'y', 'z']
}
Input String = 456"]`;
q.testcaseAnswers = `["["ad", "ae", "af", "bd", "be", "bf", "cd", "ce", "cf"]", "["pt", "pu", "pv", "qt", "qu", "qv", "rt", "ru", "rv", "st", "su", "sv"]", "["gjm", "gjn", "gjo", "gkm", "gkn", "gko", "glm", "gln", "glo", "hjm", "hjn", "hjo", "hkm", "hkn", "hko", "hlm", "hln", "hlo", "ijm", "ijn", "ijo", "ikm", "ikn", "iko", "ilm", "iln", "ilo"]"]`;

QUESTIONS.push(q);

//------------------------------------
q = new Question();

q.name = "Minimum Number Of Meeting Rooms";
q.question = "we have an array of meeting time intervals, each represented by a pair of numbers [start_i, end_i]. These pairs indicate when a meeting starts and ends. The goal is to find the minimum number of conference rooms required to accommodate all these meetings without any overlap. In other words, we want to allocate space such that no two meetings occur in the same room simultaneously.";
q.difficulty = "medium";
q.example =
`Input: [[0, 30], [5, 10], [15, 20]]

Output: 2`;
q.answer =
`def minMeetingRooms(self, intervals: List[List[int]]) -> int:
    meeting_delta = [0] * 1000010

    for start, end in intervals:
        meeting_delta[start] += 1  # Increment for a meeting starting
        meeting_delta[end] -= 1    # Decrement for a meeting ending

    return max(accumulate(meeting_delta))`;
q.testcases = `["[[0, 30],[5, 10],[15, 20]]", "[[10, 15],[20, 30],[5, 10],[0, 5]]", "[[1, 5],[2, 6],[3, 7],[8, 10],[15, 20]]"]`;
q.testcaseAnswers = `["2", "2", "3"]`;
q.followup = "Go into detail about why your solution is correct.";

QUESTIONS.push(q);

export {QUESTIONS};
