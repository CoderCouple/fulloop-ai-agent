import { QUESTION_SOURCE } from "./Const";

export function getQuestionSource(source: string): QUESTION_SOURCE {
  const sourceMap: { [key: string]: QUESTION_SOURCE } = {
    JD: QUESTION_SOURCE.JD,
    RESUME: QUESTION_SOURCE.RESUME,
  };

  if (source in sourceMap) {
    return sourceMap[source];
  } else {
    return sourceMap["JD"];
  }
}
