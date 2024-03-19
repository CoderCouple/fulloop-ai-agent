import FeedbackTab from "@src/Components/FeedbackScreen/FeedbackTab/FeedbackTab";
import { CriterionType } from "@src/Components/FeedbackScreen/SolutionTab/Criterion";
import Solution, {
  SolutionPropList,
} from "@src/Components/FeedbackScreen/SolutionTab/Solution";
import Transcript from "@src/Components/FeedbackScreen/TranscriptTab/Transcript";
import clsx from "clsx";
import React, { ReactNode, useState, HTMLAttributes } from "react";

enum TABS {
  TRANSCRIPT = "Transcript",
  FEEDBACK = "Feedback",
  SOLUTION = "Solution",
}

type TabProps = {
  title: string;
  icon: string;
  children?: ReactNode;
} & HTMLAttributes<HTMLLIElement>;

export const Tab: React.FC<TabProps> = ({
  title,
  icon,
  children,
  ...props
}) => {
  return (
    <li className="me-2" {...props}>
      <button className="inline-flex items-center justify-center border-b-2 border-transparent rounded-t-lg group text-2xl m-5">
        <img src={icon} alt="" className="w-8 h-8 me-2" />
        {/* Use <img> for SVG icon */}
        {title}
      </button>
      <div>{children}</div>
    </li>
  );
};

type TabsProps = {
  children: React.ReactElement<TabProps>[];
};

const solutionData: SolutionPropList = {
  solutions: [
    {
      title: "Iterative Solution Using BFS",
      approach: {
        title: "Approach",
        items: [
          "Use Breadth-First Search (BFS) to iteratively generate all possible combinations and then filter out the valid ones.",
        ],
        type: CriterionType.NORMAL,
      },
      pros: {
        title: "Pros",
        items: [
          "Non-Recursive: Avoids the stack overflow risk associated with deep recursive calls.",
          "Explicit State Management: Each state is explicitly managed and processed, which might be clearer for some.",
        ],
        type: CriterionType.PRO,
      },
      cons: {
        title: "Cons",
        items: [
          "Memory Usage: Might consume more memory since it stores intermediate states in a queue.",
          "Less Intuitive: For many, iterative solutions to problems inherently suited for recursion/backtracking might be less intuitive.",
        ],
        type: CriterionType.CON,
      },
      codeBlock: {
        code: `import java.util.ArrayList;
  import java.util.LinkedList;
  import java.util.List;
  import java.util.Queue;
  
  public class Solution {
      class Node {
          String str;
          int open, close;
          Node(String s, int o, int c) {
              str = s;
              open = o;
              close = c;
          }
      }
  
      public List<String> generateParenthesis(int n) {
          List<String> result = new ArrayList<>();
          Queue<Node> queue = new LinkedList<>();
          queue.add(new Node("", 0, 0));
          while (!queue.isEmpty()) {
              Node current = queue.poll();
              if (current.str.length() == n * 2) {
                  result.add(current.str);
                  continue;
              }
              if (current.open < n) queue.add(new Node(current.str + "(", current.open + 1, current.close));
              if (current.close < current.open) queue.add(new Node(current.str + ")", current.open, current.close + 1));
          }
          return result;
      }
  }`,
        language: "javascript",
      },
    },
    {
      title: "Iterative Solution Using BFS",
      approach: {
        title: "Approach",
        items: [
          "Use Breadth-First Search (BFS) to iteratively generate all possible combinations and then filter out the valid ones.",
        ],
        type: CriterionType.NORMAL,
      },
      pros: {
        title: "Pros",
        items: [
          "Non-Recursive: Avoids the stack overflow risk associated with deep recursive calls.",
          "Explicit State Management: Each state is explicitly managed and processed, which might be clearer for some.",
        ],
        type: CriterionType.PRO,
      },
      cons: {
        title: "Cons",
        items: [
          "Memory Usage: Might consume more memory since it stores intermediate states in a queue.",
          "Less Intuitive: For many, iterative solutions to problems inherently suited for recursion/backtracking might be less intuitive.",
        ],
        type: CriterionType.CON,
      },
      codeBlock: {
        code: `import java.util.ArrayList;
  import java.util.LinkedList;
  import java.util.List;
  import java.util.Queue;
  
  public class Solution {
      class Node {
          String str;
          int open, close;
          Node(String s, int o, int c) {
              str = s;
              open = o;
              close = c;
          }
      }
  
      public List<String> generateParenthesis(int n) {
          List<String> result = new ArrayList<>();
          Queue<Node> queue = new LinkedList<>();
          queue.add(new Node("", 0, 0));
          while (!queue.isEmpty()) {
              Node current = queue.poll();
              if (current.str.length() == n * 2) {
                  result.add(current.str);
                  continue;
              }
              if (current.open < n) queue.add(new Node(current.str + "(", current.open + 1, current.close));
              if (current.close < current.open) queue.add(new Node(current.str + ")", current.open, current.close + 1));
          }
          return result;
      }
  }`,
        language: "javascript",
      },
    },
  ],
};

export const Tabs: React.FC<TabsProps> = ({ children }) => {
  const [activeTab, setActiveTab] = useState(children[0].props.title);

  return (
    <div className=" justify-start items-start flex flex-col w-full">
      <div className="mb-5 mt-2">
        <ul className="flex flex-wrap text-sm font-medium text-center text-gray-500 dark:text-gray-400 gap-4">
          {React.Children.map(children, (child) =>
            React.cloneElement(child, {
              onClick: () => setActiveTab(child.props.title),
              "aria-current":
                activeTab === child.props.title ? "page" : undefined,
              className: clsx(
                activeTab === child.props.title
                  ? "text-main-color-900 text-center border-main-color-900"
                  : "border-transparent",
                "pb-4 text-center hover:text-main-color-600 hover:border-main-color-600 dark:hover:text-main-color-600 inline-flex items-center justify-center border-b-2 rounded-t-lg active group"
              ),
            })
          )}
        </ul>
      </div>

      <div className="flex flex-col w-full">
        {activeTab === TABS.FEEDBACK && <FeedbackTab />}
      </div>
      <div className="flex flex-col w-full ">
        {activeTab === TABS.SOLUTION && <Solution {...solutionData} />}
      </div>
      <div className="flex flex-col w-full">
        {activeTab === TABS.TRANSCRIPT && <Transcript />}
      </div>
    </div>
  );
};
