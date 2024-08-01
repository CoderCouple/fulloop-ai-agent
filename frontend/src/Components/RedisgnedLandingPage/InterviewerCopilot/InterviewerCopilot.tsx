import { ImageSources, TextContent } from "./const";
import CopilotHeading from "./CopilotHeading";
import MainComponent from "./MainComponent";

export default function InterviewerCopilot() {
  return (
    <div className="flex justify-center flex-col bg-white-50">
      <div>
        <CopilotHeading />
      </div>
      <div id="autopilot">
        <MainComponent
          featureImage={ImageSources.MessageIcon}
          mainImage={ImageSources.CopilotImage}
          h1={TextContent.ShareTeamInboxesH1}
          p={TextContent.ShareTeamInboxesP}
          l1={TextContent.ShareTeamInboxesL1}
          l2={TextContent.ShareTeamInboxesL2}
          l3={TextContent.ShareTeamInboxesL3}
        />
      </div>
      <div id="co-pilot" className="-mt-20 md:-mt-12"></div>

      <MainComponent
        featureImage={ImageSources.MessageIcon}
        mainImage={ImageSources.CopilotImage2}
        h1={TextContent.DeliverInstantAnswersH1}
        p={TextContent.DeliverInstantAnswersP}
        l1={TextContent.DeliverInstantAnswersL1}
        l2={TextContent.DeliverInstantAnswersL2}
        l3={TextContent.DeliverInstantAnswersL3}
        reverse
        biggerParagraph
      />
    </div>
  );
}
