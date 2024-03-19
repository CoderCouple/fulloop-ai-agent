import { Tabs, Tab } from "@src/Shared/Tab/Tab";
import PerformanceCard from "./PerformanceCard";
import UserProfile from "./UserProfile";

const cardData = [
  {
    cardImageUrl: "/assets/feedback/parameter_cards/bugs.svg",
    cardType: "Bugs",
    segments: [
      { segmentKey: "Speed", segmentValue: "Fast" },
      { segmentKey: "Efficiency", segmentValue: "High" },
    ],
  },
  {
    cardImageUrl: "/assets/feedback/parameter_cards/bugs.svg",
    cardType: "Bugs",
    segments: [
      { segmentKey: "Speed", segmentValue: "Fast" },
      { segmentKey: "Efficiency", segmentValue: "High" },
    ],
  },
  {
    cardImageUrl: "/assets/feedback/parameter_cards/bugs.svg",
    cardType: "Bugs",
    segments: [
      { segmentKey: "Speed", segmentValue: "Fast" },
      { segmentKey: "Efficiency", segmentValue: "High" },
    ],
  },
  {
    cardImageUrl: "/assets/feedback/parameter_cards/bugs.svg",
    cardType: "Bugs",
    segments: [
      { segmentKey: "Speed", segmentValue: "Fast" },
      { segmentKey: "Efficiency", segmentValue: "High" },
    ],
  },
  {
    cardImageUrl: "/assets/feedback/parameter_cards/bugs.svg",
    cardType: "Bugs",
    segments: [
      { segmentKey: "Speed", segmentValue: "Fast" },
      { segmentKey: "Efficiency", segmentValue: "High" },
    ],
  },

  {
    cardImageUrl: "/assets/feedback/parameter_cards/bugs.svg",
    cardType: "Bugs",
    segments: [
      { segmentKey: "Speed", segmentValue: "Fast" },
      { segmentKey: "Efficiency", segmentValue: "High" },
    ],
  }
];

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

export default function Feedback() {
  return (
    <div className="w-full p-8">
      <div className="w-full min-w-1 shadow sm:rounded-3xl p-6 gap-2 flex flex-col bg-white-50 border">
        <div className="shadow sm:rounded-3xl w-full p-6 gap-2 flex bg-white-50  border ">
          <UserProfile
            profileImageUrl="/assets/feedback/profile/profile.svg"
            name="Sunil"
            percentage={70}
            status={status}
          />
          <div className="w-full  flex flex-row flex-wrap gap-10 h-fit my-10 mx-20">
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
