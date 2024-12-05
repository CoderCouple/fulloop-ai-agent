import { getJobDetailsApi } from "@src/Components/Client/api/API";
import { SUCCESS_CODE } from "@src/Components/Client/PreScreenInterview/Const";
import {
  BACKEND_URL,
  DEFAULT_CLIENT_ID,
  InterviewTypes,
} from "@src/Shared/const";
import { setJobDetails } from "@src/store/features/jobSlice";
import { setCandidateId, setJobId } from "@src/store/features/userSlice";
import {
  setCodingInterviewCode,
  setCodingInterviewStatus,
  setIsFeedbackAvailable,
  setPreScreeningInterviewCode,
  setPreScreeningInterviewStatus,
  updateInterviewType,
} from "@src/store/features/sessionSlice";
import { AppDispatch } from "@src/store/store";
import axios from "axios";
import { INTERVIEW_STATUS } from "@src/Components/Candidate/Prescreen/Const";
import { InterviewStatusMessage } from "@src/Components/Candidate/Const";

interface InterviewDetailsResponse {
  result: {
    interviewType: string;
    jobId: string;
    candidateId: string;
    status: string;
  };
  statusCode: number;
}

export const getCandidateInterviewDetails = async (code: string) => {
  try {
    const response = await axios.get<InterviewDetailsResponse>(
      `${BACKEND_URL}/interview/details?interviewCode=${code}`
    );
    if (response.data.statusCode !== SUCCESS_CODE) {
      throw new Error("get candidate id error");
    }
    return response.data;
  } catch (error) {
    throw new Error("get candidate id error");
  }
};

export const startInterviewApi = async (
  candidateId: string,
  interviewCode: string
) => {
  try {
    return await axios.put(`${BACKEND_URL}/interview/${interviewCode}/start`, {
      candidateId,
    });
  } catch (error) {
    console.error("Start interview error");
  }
};

export const endInterviewApi = async (
  candidateId: string,
  interviewCode: string
) => {
  try {
    return await axios.put(`${BACKEND_URL}/interview/${interviewCode}/end`, {
      candidateId,
    });
  } catch (error) {
    console.error("End interview error");
  }
};

export interface CandidateInterviewStatus {
  interviewCode: string;
  interviewType: string;
  status: string;
}

export interface CandidateDetails {
  candidateId: string;
  clerkUserId: string;
  jobId: string;
  candidateInterviewStatus: CandidateInterviewStatus[];
}

export interface CandidateDetailsResponse {
  result: CandidateDetails;
  statusCode: number;
}

export const getCandidateDetails = async (clerkUserId: string) => {
  try {
    const response = await axios.get<CandidateDetailsResponse>(
      `${BACKEND_URL}/candidate`,
      { params: { clerkUserId } }
    );
    if (response.data.statusCode !== 200) {
      throw new Error("Error fetching candidate details");
    }
    return response.data.result;
  } catch (error) {
    throw new Error("Error fetching candidate details");
  }
};

interface CandidateDetailsResult {
  jobId: string;
  candidateId: string;
}

export const fetchCadidateDetails = async (
  dispatch: AppDispatch,
  clerkUserId: string
): Promise<CandidateDetailsResult | undefined> => {
  try {
    if (clerkUserId) {
      const candidateDetailsResponse = await getCandidateDetails(clerkUserId);
      candidateDetailsResponse.candidateInterviewStatus.find((interview) => {
        if (interview.status === INTERVIEW_STATUS.INTERVIEW_ENDED) {
          dispatch(setIsFeedbackAvailable(true));
        }
        if (interview.interviewType === InterviewTypes.SCREENING_INTERVIEW) {
          dispatch(setPreScreeningInterviewStatus(interview.status));
          dispatch(setPreScreeningInterviewCode(interview.interviewCode));
          dispatch(updateInterviewType(interview.interviewType));
        } else if (interview.interviewType === InterviewTypes.CODING) {
          dispatch(setCodingInterviewStatus(interview.status));
          dispatch(setCodingInterviewCode(interview.interviewCode));
          dispatch(updateInterviewType(interview.interviewType));
        }
      });
      const jobDetailsResponse = await getJobDetailsApi(DEFAULT_CLIENT_ID);
      dispatch(setJobDetails(jobDetailsResponse.jobs));
      if (candidateDetailsResponse.jobId) {
        return {
          jobId: candidateDetailsResponse.jobId,
          candidateId: candidateDetailsResponse.candidateId,
        };
      } else {
        if (jobDetailsResponse.jobs && jobDetailsResponse.jobs.length > 0) {
          return {
            jobId: jobDetailsResponse.jobs[0].jobId,
            candidateId: candidateDetailsResponse.candidateId,
          };
        }
      }
    }
  } catch (error) {
    console.error(error);
  }
};

export interface PostCandidateResumeResponse {
  result: string;
  statusCode: number;
}

export interface PostCandidateResumeRequest {
  jobId: string;
  candidateId: string;
  resumes?: File;
}

export const verifyInterviewCode = async (
  interviewCode: string,
  dispatch?: AppDispatch
) => {
  try {
    const response = await getCandidateInterviewDetails(interviewCode);
    if (dispatch) {
      dispatch(setCandidateId(response.result.candidateId));
      dispatch(setJobId(response.result.jobId));
    }

    if (
      response.result.status !== INTERVIEW_STATUS.INTERVIEW_ENDED &&
      response.statusCode === SUCCESS_CODE
    ) {
      if (
        dispatch &&
        response.result.interviewType === InterviewTypes.SCREENING_INTERVIEW
      ) {
        dispatch(setPreScreeningInterviewCode(interviewCode));
        dispatch(updateInterviewType(response.result.interviewType));
      } else if (
        dispatch &&
        response.result.interviewType === InterviewTypes.CODING
      ) {
        dispatch(setCodingInterviewCode(interviewCode));
        dispatch(updateInterviewType(response.result.interviewType));
      }
      return { isValid: true, message: "" };
    } else if (response.result.status === INTERVIEW_STATUS.INTERVIEW_ENDED) {
      return {
        isValid: false,
        message: InterviewStatusMessage.INTERVIEW_ENDED,
      };
    } else {
      return {
        isValid: false,
        message: InterviewStatusMessage.INVALID_INTERVIEW_CODE,
      };
    }
  } catch (error) {
    return {
      isValid: false,
      message: InterviewStatusMessage.INVALID_INTERVIEW_CODE,
    };
  }
};

export const postCandidateResume = async (
  jobId: string,
  candidateId: string,
  resume?: File,
  formData?: {
    fullName: string;
    email: string;
    phoneNumber: string;
    workPlaceType: string;
    github?: string;
    linkedin?: string;
  }
): Promise<PostCandidateResumeResponse> => {
  const postRequestData = new FormData();
  postRequestData.append("jobId", jobId);
  postRequestData.append("candidateId", candidateId);
  if (resume) {
    postRequestData.append("resumes", resume);
  }
  if (formData) {
    postRequestData.append("fullName", formData.fullName);
    postRequestData.append("email", formData.email);
    postRequestData.append("phoneNumber", formData.phoneNumber);
    postRequestData.append("workPlaceType", formData.workPlaceType);
    if (formData.github) {
      postRequestData.append("github", formData.github);
    }
    if (formData.linkedin) {
      postRequestData.append("linkedin", formData.linkedin);
    }
  }

  const options = {
    method: "POST",
    url: `${BACKEND_URL}/candidate/resume`,
    headers: {
      "Content-Type": "multipart/form-data",
    },
    data: postRequestData,
  };

  try {
    const response = await axios.request(options);
    return response.data;
  } catch (error: unknown) {
    console.error("Error uploading file:", error);
    if (axios.isAxiosError(error)) {
      console.error("Axios error message:", error.message);
      console.error("Axios error response:", error.response);
    } else {
      console.error("Unknown error", error);
    }
    throw error;
  }
};

export interface UpdateJobIdResponse {
  result: string;
  statusCode: number;
}

export const updateJobId = async (
  jobId: string,
  candidateId: string
): Promise<UpdateJobIdResponse> => {
  const options = {
    method: "POST",
    url: `${BACKEND_URL}/candidate/update?candidateId=${candidateId}&jobId=${jobId}`,
    headers: {
      "Content-Type": "application/json",
    },
  };
  try {
    const response = await axios.request(options);
    return response.data;
  } catch (error) {
    console.error("Error updating job id:", error);
    throw error;
  }
};
