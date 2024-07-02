import CodingMetric from "./CodingMetric";
import { CodingMetricsMock } from "../MockData";
import CodingWindow from "./CodingWindow";
import TranscriptTab from "./TranscriptTab";
import Splitter from "@src/Shared/Splitter/Splitter";

const IndividualCandidateCoding = () => {
  return (
    <>
      <div>
        <div className="bg-white-50 p-4 rounded-lg grid grid-cols-3 gap-3">
          {CodingMetricsMock.map((metric) => (
            <CodingMetric
              title={metric.title}
              idealScore={metric.idealScore}
              score={metric.score}
            />
          ))}
        </div>
      </div>
      <div>
        <div className="bg-white-50 p-4 rounded-lg h-[60vh]">
          <Splitter
            LeftComp={
              <CodingWindow
                code={`class Solution:\n    def minMeetingRooms(self, intervals: List[List[int]]) -> int:\n        # Your code here\n        pass\n\n# Test cases\nintervals1 = [[0, 30], [5, 10], [15, 20]]\nintervals2 = [[10, 15], [20, 30], [5, 10], [0, 5]]\nintervals3 = [[1, 5], [2, 6], [3, 7], [8, 10], [15, 20]]\nprint(Solution().minMeetingRooms(intervals1))\nprint(Solution().minMeetingRooms(intervals2))\nprint(Solution().minMeetingRooms(intervals3))`}
              />
            }
            RightComp={<TranscriptTab />}
          />
        </div>
      </div>
    </>
  );
};

export default IndividualCandidateCoding;
