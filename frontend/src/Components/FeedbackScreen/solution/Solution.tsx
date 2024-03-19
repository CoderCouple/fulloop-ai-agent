import React from "react";
import CodeBlock from "./CodeBlock";
import Criterion, { CriterionProp } from "./Criterion";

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

export interface SolutionPropList {
  solutions: SolutionProp[]; // An array of SolutionProp
}

const Solution: React.FC<SolutionPropList> = (solutionData) => {
  return (
    <>
      <div className="font-bold text-3xl border border-solid border-t-0 border-l-0 border-r-0 pb-3 mb-4 flex flex-col w-full">
        Solution
      </div>
      {solutionData.solutions.map((data) => (
        <div className="w-full p-4 bg-white rounded-xl shadow-md border space-y-4 m-2">
          <h1 className="text-4xl font-semibold">{data.title}</h1>
          <Criterion {...data.approach} />
          <CodeBlock {...data.codeBlock} />
          <Criterion {...data.pros} />
          <Criterion {...data.cons} />
        </div>
      ))}
    </>
  );
};

export default Solution;
