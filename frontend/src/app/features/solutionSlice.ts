import { createSlice, PayloadAction } from "@reduxjs/toolkit";
import { State } from "../store";

export interface Solution {
  title: string;
  approach: string;
  code: string;
  timeComplexity?: string;
  spaceComplexity?: string;
  pros: string[];
  cons: string[];
  language: string;
}
interface SolutionSet {
  yourSolution: Solution;
  otherSolutions: Solution[];
}

export interface SolutionState extends State {
  solutionSet: SolutionSet;
}

// Define the initial state using that type
const initialState: SolutionState = {
  stateName: "SolutionState",
  solutionSet: {
    yourSolution: {
      title: "Your Solution",
      approach:
        "Iterate through the array once, inserting each element's value and index into a HashMap. While iterating, check if the complement of the current element exists in the HashMap. If found, return the indices of the current element and its complement. If no solution is found, throw an exception.",
      pros: [
        "Efficient: Solves the problem in a single pass through the array with optimal time complexity O(n).",
        "Space Optimization: Utilizes a HashMap for constant time lookup, leading to efficient runtime performance.",
        "Handles Duplicates: Correctly identifies distinct pairs of elements that sum up to the target.",
      ],
      cons: [
        "Handling No Solution: Throws an exception if no valid solution is found.",
        "Order of Pairs: Does not preserve the order of elements in the input array when returning indices.",
        "Potential False Positives: Possibility of encountering false positives, but minimal in practice.",
      ],
      code: `import java.util.HashMap;
import java.util.Map;

public class TwoSum {
    public int[] twoSum(int[] nums, int target) {
        Map<Integer, Integer> map = new HashMap<>();
        for (int i = 0; i < nums.length; i++) {
            int complement = target - nums[i];
            if (map.containsKey(complement)) {
                return new int[] { map.get(complement), i };
            }
            map.put(nums[i], i);
        }
        throw new IllegalArgumentException("No two sum solution");
    }
}
`,
      language: "java",
    },
    otherSolutions: [
      {
        title: "Brute force",
        approach:
          "The brute force approach is simple. Loop through each element x and find if there is another value that equals to target−x.",
        pros: [
          "The brute force approach is straightforward and easy to understand. It involves a simple loop that iterates through each element of the array.",
          "This approach does not require any additional space beyond the input array itself. It has a space complexity of O(1), making it memory-efficient.",
        ],
        cons: [
          "The time complexity of the brute force approach is O(n^2), where n is the number of elements in the array. This is because, for each element, it iterates through the rest of the array to find its complement.",
          "As the size of the input array increases, the time taken to find the solution also increases quadratically. This makes the brute force approach inefficient for large datasets.",
          "The brute force approach may perform redundant checks, as it iterates through each element and compares it with every other element in the array. This can lead to unnecessary iterations and comparisons, especially if the array contains duplicate elements.",
        ],
        code: `class Solution {
      public int[] twoSum(int[] nums, int target) {
          for (int i = 0; i < nums.length; i++) {
              for (int j = i + 1; j < nums.length; j++) {
                  if (nums[j] == target - nums[i]) {
                      return new int[] { i, j };
                  }
              }
          }
          // In case there is no solution, we'll just return null
          return null;
      }
  }`,
        language: "java",
      },
      {
        title: "Two-pass Solution",
        approach:
          "First Pass: Iterate through the array and store each element's value as a key and its index as a value in a hash table. Second Pass: Iterate through the array again. For each element, calculate its complement (target - nums[i]) and check if this complement exists in the hash table. If found, return the current element's index and the index of its complement from the hash table. Ensure that the complement is not the current element itself to avoid counting it twice. This approach efficiently finds the indices of the two elements that sum up to the target in two iterations through the array, utilizing a hash table for fast lookup..",
        pros: [
          "Using a hash table allows for constant time (amortized O(1)) lookup, which significantly improves the runtime complexity compared to other approaches that may require linear search.",
          "This approach has a time complexity of O(n), which is optimal for solving the Two Sum problem in a single pass through the array.",
          "The hash table approach handles duplicates gracefully. It correctly identifies distinct pairs of elements that sum up to the target, even if there are duplicate values in the array.",
        ],
        cons: [
          "While the time complexity is optimal, the space complexity of this approach is O(n), where n is the number of elements in the array. This is because we need to store all the elements in the hash table.",
          "Although hash tables offer fast lookup, there's a possibility of hash collisions, which can lead to performance degradation. While modern hash table implementations handle collisions well, in the worst-case scenario, lookup time may degrade to O(n).",
          "This approach doesn't preserve the order of elements in the input array. If the order of the output matters, you would need additional steps to track the indices or consider alternative approaches.",
        ],
        code: `class Solution {
    public int[] twoSum(int[] nums, int target) {
        Map<Integer, Integer> map = new HashMap<>();
        for (int i = 0; i < nums.length; i++) {
            map.put(nums[i], i);
        }
        for (int i = 0; i < nums.length; i++) {
            int complement = target - nums[i];
            if (map.containsKey(complement) && map.get(complement) != i) {
                return new int[] { i, map.get(complement) };
            }
        }
        // In case there is no solution, we'll just return null
        return null;
    }
}`,
        language: "java",
      },
      {
        title: "One-pass Solution",
        approach:
          "One-Pass Iteration: Iterate through the array. While iterating, insert each element's value as a key and its index as a value into a hash table. Check for Complement: While iterating, for each element, check if its complement (target - current_element) exists in the hash table. If found, return the current element's index and the index of its complement from the hash table, which forms the desired pair that sums up to the target. Ensure to avoid counting an element itself as its own complement. This approach efficiently finds the indices of the two elements that sum up to the target in a single pass through the array, leveraging a hash table for constant time lookup.",
        pros: [
          "Efficiency: This approach is highly efficient, as it solves the problem in a single pass through the array. It performs both insertion into the hash table and lookup for the complement in the same iteration, leading to optimal time complexity of O(n).",
          "Space Optimization: While the space complexity remains O(n) to store the hash table, this approach may be more space-efficient in practice compared to the two-pass hash table approach. This is because it avoids the need to prepopulate the hash table with all elements before performing lookups.",
        ],
        cons: [
          "Since we're checking for the complement while iterating through the array, there's a possibility of encountering false positives. In other words, an element's complement might exist later in the array, but we may have already skipped over it during the iteration. This could lead to missing valid solutions.",
          "Similar to the two-pass approach, this method also does not preserve the order of elements in the input array when returning the indices of the two elements that sum up to the target. If maintaining the order of pairs is important, additional steps would be needed.",
        ],
        code: `class Solution {
    public int[] twoSum(int[] nums, int target) {
        Map<Integer, Integer> map = new HashMap<>();
        for (int i = 0; i < nums.length; i++) {
            map.put(nums[i], i);
        }
        for (int i = 0; i < nums.length; i++) {
            int complement = target - nums[i];
            if (map.containsKey(complement) && map.get(complement) != i) {
                return new int[] { i, map.get(complement) };
            }
        }
        // In case there is no solution, we'll just return null
        return null;
    }
}`,
        language: "java",
      },
    ],
  },
};

function updateSolutionFields(existingSolution: Solution, newSolution: Partial<Solution>): Solution {
  const updatedSolution = { ...existingSolution };
  
  if (newSolution.title != null) updatedSolution.title = newSolution.title;
  if (newSolution.approach != null) updatedSolution.approach = newSolution.approach;
  if (newSolution.code != null) updatedSolution.code = newSolution.code;
  if (newSolution.timeComplexity != null) updatedSolution.timeComplexity = newSolution.timeComplexity;
  if (newSolution.spaceComplexity != null) updatedSolution.spaceComplexity = newSolution.spaceComplexity;
  if (newSolution.pros && newSolution.pros.length > 0) updatedSolution.pros = newSolution.pros;
  if (newSolution.cons && newSolution.cons.length > 0) updatedSolution.cons = newSolution.cons;
  if (newSolution.language != null) updatedSolution.language = newSolution.language;

  return updatedSolution;
}

export const solutionSlice = createSlice({
  name: 'solution',
  initialState,
  reducers: {
    updateYourSolution: (state, action: PayloadAction<Partial<Solution>>) => {
      state.solutionSet.yourSolution = updateSolutionFields(state.solutionSet.yourSolution, action.payload);
    },
    updateOtherSolutions: (state, action: PayloadAction<Array<Partial<Solution>>>) => {
      if (action.payload && action.payload.length > 0) {
        state.solutionSet.otherSolutions = state.solutionSet.otherSolutions.map((solution, index) => 
          action.payload[index] ? updateSolutionFields(solution, action.payload[index]) : solution
        );
      }
    },
  },
});

// Export the action creators
export const { updateYourSolution, updateOtherSolutions } =
  solutionSlice.actions;

// Export the reducer, to be used in the store configuration
export default solutionSlice.reducer;
