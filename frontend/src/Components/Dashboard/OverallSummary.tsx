import FeedbackCard from "@src/Shared/FeedbackCard/FeedbackCard";
import { CircularProgressbar, buildStyles } from "react-circular-progressbar";

const maxScore = 10;
const preScreenScore = 78;
const codingScore = 82;
const resumeScore = 90;

const preScreenProgressBarData = [
  {
    title: "AI Questions",
    value: 8,
    max: maxScore,
    color: "#34A853",
    backgroundColor: "#EBF7EE",
  },
  {
    title: "Normal Question",
    value: 7,
    max: maxScore,
    color: "#C22B20",
    backgroundColor: "#F9EAE9",
  },
];

const codingProgressBarData = [
  {
    title: "Problem solving",
    value: 8,
    max: maxScore,
    color: "#34A853",
    backgroundColor: "#EBF7EE",
  },
  {
    title: "Optimization",
    value: 7,
    max: maxScore,
    color: "#C22B20",
    backgroundColor: "#F9EAE9",
  },
  {
    title: "Code Quality",
    value: 8,
    max: maxScore,
    color: "#34A853",
    backgroundColor: "#EBF7EE",
  },
  {
    title: "Debugging",
    value: 7,
    max: maxScore,
    color: "#C22B20",
    backgroundColor: "#F9EAE9",
  },
  {
    title: "Coding",
    value: 8,
    max: maxScore,
    color: "#34A853",
    backgroundColor: "#EBF7EE",
  },
];

const resumeProgressBarData = [
  {
    title: "Job relevance",
    value: 9,
    max: maxScore,
    color: "#34A853",
    backgroundColor: "#EBF7EE",
  },
  {
    title: "Skills",
    value: 8,
    max: maxScore,
    color: "#34A853",
    backgroundColor: "#EBF7EE",
  },
  {
    title: "Work Experience",
    value: 9,
    max: maxScore,
    color: "#34A853",
    backgroundColor: "#EBF7EE",
  },
  {
    title: "University",
    value: 9,
    max: maxScore,
    color: "#34A853",
    backgroundColor: "#EBF7EE",
  },
];

const menuItems = [
  { label: "Option 1", href: "#option1_link" },
  { label: "Option 2", href: "#option2_link" },
  { label: "Option 3", href: "#option3_link" },
];

export default function OverallSummary() {
  return (
    <>
      <div className="flex max-w-max space-x-4">
        <div className="flex">
          <FeedbackCard
            title="Pre Screen interview"
            progressBarData={preScreenProgressBarData}
            menuItems={menuItems}
            score={8}
            maxScore={10}
          />
        </div>
        <div className="flex">
          <FeedbackCard
            title="Coding interview"
            progressBarData={codingProgressBarData}
            menuItems={menuItems}
            score={8}
            maxScore={10}
          />
        </div>
        <div className="flex ">
          <FeedbackCard
            title="Resume"
            progressBarData={resumeProgressBarData}
            menuItems={menuItems}
            score={9}
            maxScore={10}
          />
        </div>
      </div>
      <div className="bg-white-50 rounded-lg p-4 mb-4 ">
        <div className="flex justify-between items-start mb-2 ">
          <div className="min-w-0 flex-1">
            <p className="font-semibold text-lg text-gray-900 py-2">
              Pre Screen Score
            </p>
            <div className="font-normal text-gray-700 py-2">
              your performance in the interview was unfortunately not up to the
              mark. You were unable to provide a solution to the problem and did
              not demonstrate a clear understanding of the problem.
            </div>
            <div className="space-x-5 py-2">
              {preScreenProgressBarData.map((data, index) => (
                <span
                  key={index}
                  style={{
                    color: data.color,
                    backgroundColor: data.backgroundColor,
                    padding: "4px 8px",
                    borderRadius: "9999px",
                    display: "inline-block",
                  }}
                >
                  {data.title}
                </span>
              ))}
            </div>
          </div>
          <div className="flex justify-center my-4">
            <div style={{ width: 100, height: 100 }}>
              <CircularProgressbar
                value={preScreenScore}
                text={`${preScreenScore}%`}
                styles={buildStyles({
                  pathColor: "#473BCE",
                  textColor: "#1D2939",
                  trailColor: "#d6d6d6",
                  textSize: "16px",
                })}
              />
            </div>
          </div>
        </div>
      </div>
      <div className="bg-white-50 rounded-lg p-4 mb-4 ">
        <div className="flex justify-between items-start mb-2 ">
          <div className="min-w-0 flex-1">
            <p className="font-semibold text-lg text-gray-900 py-2">Coding</p>
            <div className="font-normal text-gray-700 py-2">
              your performance in the interview was unfortunately not up to the
              mark. You were unable to provide a solution to the problem and did
              not demonstrate a clear understanding of the problem.
            </div>
            <div className="space-x-5 py-2">
              {codingProgressBarData.map((data, index) => (
                <span
                  key={index}
                  style={{
                    color: data.color,
                    backgroundColor: data.backgroundColor,
                    padding: "4px 8px",
                    borderRadius: "9999px",
                    display: "inline-block",
                  }}
                >
                  {data.title}
                </span>
              ))}
            </div>
          </div>
          <div className="flex justify-center my-4">
            <div style={{ width: 100, height: 100 }}>
              <CircularProgressbar
                value={codingScore}
                text={`${codingScore}%`}
                styles={buildStyles({
                  pathColor: "#473BCE",
                  textColor: "#1D2939",
                  trailColor: "#d6d6d6",
                  textSize: "16px",
                })}
              />
            </div>
          </div>
        </div>
      </div>
      <div className="bg-white-50 rounded-lg p-4 mb-4 ">
        <div className="flex justify-between items-start mb-2 ">
          <div className="min-w-0 flex-1">
            <p className="font-semibold text-lg text-gray-900 py-2">Resume</p>
            <div className="font-normal text-gray-700 py-2">
              Work Experience 5 year
            </div>
            <div className="space-x-5 py-2">
              {resumeProgressBarData.map((data, index) => (
                <span
                  key={index}
                  style={{
                    color: data.color,
                    backgroundColor: data.backgroundColor,
                    padding: "4px 8px",
                    borderRadius: "9999px",
                    display: "inline-block",
                  }}
                >
                  {data.title}
                </span>
              ))}
            </div>
          </div>
          <div className="flex justify-center my-4">
            <div style={{ width: 100, height: 100 }}>
              <CircularProgressbar
                value={resumeScore}
                text={`${resumeScore}%`}
                styles={buildStyles({
                  pathColor: "#473BCE",
                  textColor: "#1D2939",
                  trailColor: "#d6d6d6",
                  textSize: "16px",
                })}
              />
            </div>
          </div>
        </div>
      </div>
    </>
  );
}
