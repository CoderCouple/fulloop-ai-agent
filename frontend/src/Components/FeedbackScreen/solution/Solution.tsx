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
      {solutionData.solutions.map((data) => (
        <div className="w-full p-4 bg-white rounded-xl shadow-md border space-y-4 m-2">
          <h1 className="text-4xl font-semibold">{data.title}</h1>
          <Criterion {...data.approach}></Criterion>
          <CodeBlock {...data.codeBlock}></CodeBlock>
          <Criterion {...data.pros}></Criterion>
          <Criterion {...data.cons}></Criterion>
        </div>
      ))}
    </>
  );
};

export default Solution;
