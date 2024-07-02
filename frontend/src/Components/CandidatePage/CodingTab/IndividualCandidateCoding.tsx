import CodingMetric from "./CodingMetric";
import { CodingMetricsMock } from "../MockData";
import CodingWindow from "./CodingWindow";
import TranscriptTab from "./TranscriptTab";
import Splitter from "@src/Shared/Splitter/Splitter";
import { CodingTabDataType } from "../API";

interface IndividualCandidateCodingProps {
  CodingTabData: CodingTabDataType;
}

const IndividualCandidateCoding = ({
  CodingTabData,
}: IndividualCandidateCodingProps) => {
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
            LeftComp={<CodingWindow code={`${CodingTabData.code}`} />}
            RightComp={<TranscriptTab messages={CodingTabData.conversation} />}
          />
        </div>
      </div>
    </>
  );
};

export default IndividualCandidateCoding;
