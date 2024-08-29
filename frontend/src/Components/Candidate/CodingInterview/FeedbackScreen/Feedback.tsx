import { Tabs, Tab } from "@src/Shared/Tab/Tab";
import PerformanceCard from "./PerformanceCard";
import UserProfile from "./UserProfile";
import { Status_To_Progress } from "@src/Shared/const";
import { IRootState } from "@src/store/store";
import { useSelector } from "react-redux";
import { useEffect } from "react";
//@ts-ignore
import { useAuth, useUser } from "@clerk/clerk-react";
//import useFirebase from "../../firebase/hooks/UseFirebase";

export const tabs = [
  {
    iconUrl: "/assets/feedback/tab_icons/feedback.svg",
    title: "Feedback",
  },
  {
    iconUrl: "/assets/feedback/tab_icons/solution.svg",
    title: "Solution",
  },
  {
    iconUrl: "/assets/feedback/tab_icons/transcript.svg",
    title: "Transcript",
  },
];

//const clerkUser = useUser();

export default function Feedback() {
  //const { saveState } = useFirebase();
  useEffect(() => {
    //saveState("useEffect - Feedback");
  }, []);
  const { signOut } = useAuth();
  const interviewType = useSelector(
    (state: IRootState) => state.session.interviewType
  );
  useEffect(() => {
    if (interviewType === null) {
      signOut();
      window.location.assign("/");
    }
  }, []);
  const difficultyLevel = useSelector(
    (state: IRootState) => state.question.question.difficultyLevel || "NA"
  );
  const questionType = useSelector(
    (state: IRootState) => state.question.question.questionType || "NA"
  );
  const avgTime = useSelector(
    (state: IRootState) => state.question.question.avgTimeToSolve || "NA"
  );
  const totalTime = useSelector(
    (state: IRootState) => Math.floor(state.session.timings.totalTime / 60) || "NA"
  );
  const idealTimeComplexity = useSelector(
    (state: IRootState) => state.question.question.idealTimeComplexity || "NA"
  );
  const userTimeComplexity = useSelector(
    (state: IRootState) => state.session.code.timeComplexity || "NA"
  );
  const idealSpaceComplexity = useSelector(
    (state: IRootState) => state.question.question.idealSpaceComplexity || "NA"
  );
  const userSpaceComplexity = useSelector(
    (state: IRootState) => state.session.code.spaceComplexity || "NA"
  );
  const bugsFound = useSelector(
    (state: IRootState) => state.feedback.feedback.performance.bugs_found || 0
  );
  const hintsNeeded = useSelector(
    (state: IRootState) => state.feedback.feedback.performance.hints_needed || 0
  );
  const companies = useSelector(
    (state: IRootState) => state.question.question.companyTags || "NA"
  );
  const level = "L3 - L5";
  const hiringStatus = useSelector(
    (state: IRootState) => state.feedback.feedback.hiringStatus || "NA"
  );
  const progress = Status_To_Progress[hiringStatus];

  const cardData = [
    {
      cardImageUrl: "/assets/feedback/parameter_cards/difficulty.svg",
      cardType: "Question",
      segments: [
        { segmentKey: "Difficulty", segmentValue: difficultyLevel },
        { segmentKey: "Type", segmentValue: questionType },
      ],
    },
    {
      cardImageUrl: "/assets/feedback/parameter_cards/time.svg",
      cardType: "Time",
      segments: [
        { segmentKey: "Avg.", segmentValue: avgTime },
        { segmentKey: "Total", segmentValue: totalTime },
      ],
    },
    {
      cardImageUrl: "/assets/feedback/parameter_cards/complexity.svg",
      cardType: "Time Complexity",
      segments: [
        { segmentKey: "Optimal", segmentValue: idealTimeComplexity },
        { segmentKey: "Yours", segmentValue: userTimeComplexity },
      ],
    },
    {
      cardImageUrl: "/assets/feedback/parameter_cards/efficiency.svg",
      cardType: "Space Complexity",
      segments: [
        { segmentKey: "Optimal", segmentValue: idealSpaceComplexity },
        { segmentKey: "Yours", segmentValue: userSpaceComplexity },
      ],
    },
    {
      cardImageUrl: "/assets/feedback/parameter_cards/bugs.svg",
      cardType: "Bugs",
      segments: [
        { segmentKey: "Bugs", segmentValue: bugsFound },
        { segmentKey: "Hints", segmentValue: hintsNeeded },
      ],
    },

    {
      cardImageUrl: "/assets/feedback/parameter_cards/tier.svg",
      cardType: "Tags",
      segments: [
        { segmentKey: "Tier", segmentValue: companies },
        { segmentKey: "Level", segmentValue: level },
      ],
    },
  ];

  return (
    <div className="w-full p-8">
      <div className="w-full min-w-1 shadow sm:rounded-3xl p-6 gap-2 flex flex-col bg-white-50 border">
        <div className="shadow sm:rounded-3xl w-full p-6 gap-2 flex bg-white-50  border ">
          <UserProfile percentage={progress} status={hiringStatus} />
          <div className="w-full flex flex-row flex-wrap h-fit my-10 mx-20 gap-6">
            {cardData.map((card, index) => (
              <PerformanceCard
                key={index}
                cardImageUrl={card.cardImageUrl}
                cardType={card.cardType}
                segments={card.segments}
              />
            ))}
          </div>
        </div>
        <div className="shadow sm:rounded-3xl w-full p-6 gap-2 flex bg-white-50 border mt-4">
          <Tabs>
            {tabs.map((tab) => (
              <Tab title={tab.title} icon={tab.iconUrl}></Tab>
            ))}
          </Tabs>
        </div>
      </div>
    </div>
  );
}
