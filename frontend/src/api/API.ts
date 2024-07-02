import axios from "axios";
// @ts-ignore
import { useEffect, useState } from "react";

export const API_BASE_URL = "https://judge0-ce.p.rapidapi.com";
export const RAPIDAPI_KEY = import.meta.env.VITE_JUDGE0_KEY;
export const RAPIDAPI_HOST = "judge0-ce.p.rapidapi.com";
export const CONTENT_TYPE = "application/json";
// export const LOCALHOST_URL = "http://localhost:8080";
export const BACKEND_BASE_URL = "https://13.57.54.224:8080";

//https://jojozhuang.github.io/tutorial/online-judge-building-web-app-with-mean-stack
//https://jojozhuang.github.io/tutorial/online-judge-building-web-app-with-mean-stack/
//https://simplecoding.dev/articles/nilmadhab/let-s-deploy-our-online-code-executor-in-google-cloud-3o32
//https://rapidapi.com/judge0-official/api/judge0-ce/

/* =========================== [POST] Submission API ======================================= */
export interface SubmissionPostRequest {
  languageId: number;
  sourceCode: string;
  stdin: string;
}

export interface SubmissionPostResponse {
  token: string;
}

export const postSubmission = async (
  submissionPostRequest: SubmissionPostRequest
): Promise<SubmissionPostResponse> => {
  const options = {
    method: "POST",
    timeout: 5000,
    url: `${API_BASE_URL}/submissions`,
    params: { base64_encoded: "true", fields: "*" },
    headers: {
      "content-type": CONTENT_TYPE,
      "X-RapidAPI-Key": RAPIDAPI_KEY,
      "X-RapidAPI-Host": RAPIDAPI_HOST,
    },
    data: {
      language_id: submissionPostRequest.languageId,
      source_code: submissionPostRequest.sourceCode,
      stdin: submissionPostRequest.stdin,
    },
  };

  try {
    const response = await axios.request(options);
    return response.data;
  } catch (error) {
    console.error(error);
    throw error;
  }
};

// Example usage
// const submissionPostRequest: SubmissionPostRequest = {
//   languageId: 52,
//   sourceCode: 'YOUR_BASE64_ENCODED_SOURCE_CODE',
//   stdin: 'YOUR_BASE64_ENCODED_STDIN'
// };

//postSubmission(submissionPostRequest);

/* =========================== [GET] Submission API ======================================= */

export const getSubmission = async (
  submissionsToken: String
): Promise<SubmissionGetResponse> => {
  const options = {
    method: "GET",
    timeout: 5000,
    url: `${API_BASE_URL}/submissions/${submissionsToken}`,
    params: { base64_encoded: "true", fields: "*" },
    headers: {
      "content-type": CONTENT_TYPE,
      "X-RapidAPI-Key": RAPIDAPI_KEY,
      "X-RapidAPI-Host": RAPIDAPI_HOST,
    },
  };

  try {
    const response = await axios.request(options);
    //console.log(response);
    //console.log(transformToSubmissionResult(response.data));
    return transformToSubmissionResult(response.data);
  } catch (error) {
    console.error(error);
    throw error;
  }
};

//getSubmission("0676cae2-6c49-430e-aaf8-b04dbb1f4063")

export interface SubmissionGetResponse {
  sourceCode: string;
  languageId: number;
  input: string;
  expectedOutput: string | null;
  output: string | null;
  statusId: number;
  createdAt: string;
  finishedAt: string;
  executionTime: string;
  memoryUsed: number;
  standardError: string | null;
  token: string;
  runCount: number;
  cpuTimeLimit: string;
  cpuExtraTime: string;
  wallTimeLimit: string;
  memoryLimit: number;
  stackLimit: number;
  maxProcessesOrThreads: number;
  isPerProcessThreadTimeLimitEnabled: boolean;
  isPerProcessThreadMemoryLimitEnabled: boolean;
  maxFileSize: number;
  compileOutput: string | null;
  exitCode: number;
  exitSignal: number | null;
  message: string | null;
  wallTime: string;
  compilerOptions: string | null;
  commandLineArguments: string | null;
  isStderrRedirected: boolean;
  callbackUrl: string | null;
  additionalFiles: string | null;
  isNetworkEnabled: boolean;
  status: {
    id: number;
    description: string;
  };
  language: {
    id: number;
    name: string;
  };
}

function transformToSubmissionResult(data: any): SubmissionGetResponse {
  return {
    sourceCode: decode(data.source_code),
    languageId: data.language_id,
    input: decode(data.stdin),
    expectedOutput: data.expected_output ? decode(data.expected_output) : null,
    output: data.stdout ? decode(data.stdout) : null,
    statusId: data.status_id,
    createdAt: data.created_at,
    finishedAt: data.finished_at,
    executionTime: data.time,
    memoryUsed: data.memory,
    standardError: data.stderr ? decode(data.stderr) : null,
    token: data.token,
    runCount: data.number_of_runs,
    cpuTimeLimit: data.cpu_time_limit,
    cpuExtraTime: data.cpu_extra_time,
    wallTimeLimit: data.wall_time_limit,
    memoryLimit: data.memory_limit,
    stackLimit: data.stack_limit,
    maxProcessesOrThreads: data.max_processes_and_or_threads,
    isPerProcessThreadTimeLimitEnabled:
      data.enable_per_process_and_thread_time_limit,
    isPerProcessThreadMemoryLimitEnabled:
      data.enable_per_process_and_thread_memory_limit,
    maxFileSize: data.max_file_size,
    compileOutput: data.compile_output ? atob(data.compile_output) : null,
    exitCode: data.exit_code,
    exitSignal: data.exit_signal,
    message: data.message,
    wallTime: data.wall_time,
    compilerOptions: data.compiler_options,
    commandLineArguments: data.command_line_arguments,
    isStderrRedirected: data.redirect_stderr_to_stdout,
    callbackUrl: data.callback_url,
    additionalFiles: data.additional_files,
    isNetworkEnabled: data.enable_network,
    status: {
      id: data.status.id,
      description: data.status.description,
    },
    language: {
      id: data.language.id,
      name: data.language.name,
    },
  };
}

/* =========================== [GET] Language API ======================================= */

export const getLanguage = async (languageId: String) => {
  const options = {
    method: "GET",
    timeout: 5000,
    url: `${API_BASE_URL}/languages/${languageId}`,
    params: { base64_encoded: "true", fields: "*" },
    headers: {
      "content-type": CONTENT_TYPE,
      "X-RapidAPI-Key": RAPIDAPI_KEY,
      "X-RapidAPI-Host": RAPIDAPI_HOST,
    },
  };

  try {
    const response = await axios.request(options);
    return response.data;
  } catch (error) {
    console.error(error);
    throw error;
  }
};

//getLanguage("52")

/* =========================== [GET] Languages API ======================================= */

export const getLanguages = async () => {
  const options = {
    method: "GET",
    timeout: 5000,
    url: `${API_BASE_URL}/languages}`,
    params: { base64_encoded: "true", fields: "*" },
    headers: {
      "content-type": CONTENT_TYPE,
      "X-RapidAPI-Key": RAPIDAPI_KEY,
      "X-RapidAPI-Host": RAPIDAPI_HOST,
    },
  };

  try {
    const response = await axios.request(options);
    return response.data;
  } catch (error) {
    console.error(error);
    throw error;
  }
};

//getLanguages()

/* =========================== [GET] Languages API ======================================= */

export const getStatuses = async () => {
  const options = {
    method: "GET",
    timeout: 5000,
    url: `${API_BASE_URL}/statuses}`,
    params: { base64_encoded: "true", fields: "*" },
    headers: {
      "content-type": CONTENT_TYPE,
      "X-RapidAPI-Key": RAPIDAPI_KEY,
      "X-RapidAPI-Host": RAPIDAPI_HOST,
    },
  };

  try {
    const response = await axios.request(options);
    return response.data;
  } catch (error) {
    console.error(error);
    throw error;
  }
};

//getStatuses()

/* =========================== [GET] Languages API ======================================= */

export const getConfig = async () => {
  const options = {
    method: "GET",
    timeout: 5000,
    url: `${API_BASE_URL}/config_info}`,
    params: { base64_encoded: "true", fields: "*" },
    headers: {
      "content-type": CONTENT_TYPE,
      "X-RapidAPI-Key": RAPIDAPI_KEY,
      "X-RapidAPI-Host": RAPIDAPI_HOST,
    },
  };

  try {
    const response = await axios.request(options);
    return response.data;
  } catch (error) {
    console.error(error);
    throw error;
  }
};

//getConfig()

export const encode = (str: string): string => {
  return btoa(unescape(encodeURIComponent(str || "")));
};

export const decode = (bytes: string | null | undefined): string => {
  // Ensure 'bytes' is a string to prevent runtime errors in 'atob'
  const safeBytes = bytes || "";
  const escaped = escape(atob(safeBytes));
  try {
    return decodeURIComponent(escaped);
  } catch {
    return unescape(escaped);
  }
};

/* =========================== [POST] Answer API ======================================= */

export interface AnswerPostRequest {
  candidateId: string;
  parentQuestionId: string;
  questionId: string;
  question: string;
  answer: string;
  jobId: string;
}

export interface postAnswerResponse {
  data: {
    result: { questionId: string; question: string };
    statusCode: number;
  };
}

export const postAnswer = async (
  answerPostRequest: AnswerPostRequest
): Promise<postAnswerResponse> => {
  // return {
  //   data: {
  //     result: {
  //       questionId: `question_${Date.now()}`,
  //       question: "This is the Follow-up Question",
  //     },
  //     statusCode: [200, 204, 200][Math.round(Math.random() * 2)],
  //   },
  // };

  // COMMENT FOLLOWING BEFORE COMMIT
  const options = {
    method: "POST",
    url: `${BACKEND_BASE_URL}/v1/question/answer`,
    headers: {
      "Content-Type": CONTENT_TYPE,
    },
    data: answerPostRequest,
  };

  try {
    return await axios.request(options);
    console.log("Answer submitted successfully.");
  } catch (error) {
    console.error("Error submitting answer:", error);
    throw error;
  }
};

type getQuestionResponse = {
  data: {
    result: {
      questions: {
        questionId: string;
        question: string;
      }[];
    };
    statusCode: number;
  };
};

export const getQuestionsApi = async (
  candidateId: string,
  jobId: string
): Promise<getQuestionResponse> => {
  // return {
  //   data: {
  //     result: {
  //       questions: [
  //         {
  //           questionId: "1",
  //           question: "This is a question",
  //         },
  //       ],
  //     },
  //     statusCode: 200,
  //   },
  // };
  try {
    // const response = await axios.get(
    //   `${API_BASE_URL}/v1/question/preScreenQuestions`,
    //   { params: { candidateId, jobId } }
    // );
    // COMMENT FOLLOWING BEFORE COMMIT
    const response = await axios.get(
      `${BACKEND_BASE_URL}/v1/question/preScreenQuestions`,
      { params: { candidateId, jobId } }
    );
    return response;
  } catch (error) {
    console.error("Error fetching data:", error);
    throw error;
  }
};

// export interface QuestionGetRequest {
//   candidateId: string;
//   jobId: string;
// }
// export const getQuestionsApi = async (
//   getQuestionRequest: QuestionGetRequest
// ): Promise<void> => {
//   const options = {
//     method: "GET",
//     url: "http://13.57.54.224:8080/api/v1/preScreenQuestions",
//     headers: {
//       "Content-Type": CONTENT_TYPE,
//     },
//     data: getQuestionRequest,
//   };

//   try {
//     await axios.request(options);
//     console.log("Questions retrieved");
//   } catch (error) {
//     console.error("Error submitting question:", error);
//     throw error;
//   }
// };
