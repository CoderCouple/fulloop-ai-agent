import React from "react";
import CodeBlock from "./CodeBlock";
import Criterion, { CriterionProp, CriterionType } from "./Criterion";
import { useSelector } from "react-redux";
import { IRootState } from "@src/store/store";

export interface SolutionProp {
  title: string;
  approach: CriterionProp;
  pros: CriterionProp;
  cons: CriterionProp;
  codeBlock: CodeBlock;
}

export interface CodeBlock {
  code: string;
  language?: string; // Optional prop to specify the language
}

const Solution = (): React.ReactElement => {
  const yourSolution = useSelector(
    (state: IRootState) => state.solution.solutionSet.yourSolution
  );
  const otherSolutions = useSelector(
    (state: IRootState) => state.solution.solutionSet.otherSolutions
  );

  const solutionData = [
    {
      title: yourSolution.title,
      approach: {
        title: "Approach",
        items: [yourSolution?.approach || ""],
        type: CriterionType.NORMAL,
      },
      pros: {
        title: "Pros",
        items: yourSolution?.pros || [],
        type: CriterionType.PRO,
      },
      cons: {
        title: "Cons",
        items: yourSolution?.cons || [],
        type: CriterionType.CON,
      },
      codeBlock: {
        code: yourSolution?.code || "",
        language: yourSolution?.language,
      },
    },
  ];

  otherSolutions?.map((otherSolution) => {
    let newSolution = {
      title: otherSolution.title,
      approach: {
        title: "Approach",
        items: [otherSolution?.approach || ""],
        type: CriterionType.NORMAL,
      },
      pros: {
        title: "Pros",
        items: otherSolution?.pros || [],
        type: CriterionType.PRO,
      },
      cons: {
        title: "Cons",
        items: otherSolution?.cons || [],
        type: CriterionType.CON,
      },
      codeBlock: {
        code: otherSolution?.code || "",
        language: otherSolution?.language,
      },
    };
    solutionData.push(newSolution);
  });

  return (
    <>
      <div className="font-bold text-3xl border border-solid border-t-0 border-l-0 border-r-0 pb-3 mb-4 flex flex-col w-full">
        Solution
      </div>
      {solutionData.map((data) => (
        <div className="w-full p-4 bg-white rounded-xl shadow-md border space-y-4 m-2">
          <h1 className="text-4xl font-semibold">{data.title}</h1>
          {data.pros.items && data.pros.items.length > 0 && (
            <Criterion {...data.approach} />
          )}
          {data.codeBlock?.code && data.codeBlock.code.trim() !== "" && (
            <CodeBlock {...data.codeBlock} />
          )}
          {data.pros.items && data.pros.items.length > 0 && (
            <Criterion {...data.pros} />
          )}
          {data.pros.items && data.pros.items.length > 0 && (
            <Criterion {...data.cons} />
          )}
        </div>
      ))}
    </>
  );
};

export default Solution;
