import axios from "axios";
//@ts-ignore
import { B2BAppDispatch } from "@src/app/b2bStore";

export const BACKEND_API_BASE_URL = "http://localhost:8080/v1";

export interface SubmissionPostRequest {
  jobId: string;
  files: FileList;
}

export interface SubmissionPostResponse {
  result: string;
  statusCode: number;
}

export const postBulkUpload = async (
  jobId: string,
  files: FileList
): Promise<SubmissionPostResponse> => {
  const formData = new FormData();
  for (let i = 0; i < files.length; i++) {
    formData.append("resumes", files[i]);
  }

  const options = {
    method: "POST",
    url: `${BACKEND_API_BASE_URL}/jobApplication/${jobId}/bulk`,
    headers: {
      "Content-Type": "multipart/form-data",
    },
    data: formData,
  };

  try {
    const response = await axios.request(options);
    return response.data;
  } catch (error) {
    console.error("Error uploading files", error);
    throw error;
  }
};

export const fetchJobApplications =
  //@ts-ignore
  (jobId: string) => async (dispatch: B2BAppDispatch) => {
    try {
      const response = await axios.get(
        `${BACKEND_API_BASE_URL}/jobApplication/summary`,
        {
          params: { jobId },
        }
      );
      console.log(response);
      if (response.status === 200) {
        //dispatch(setJobApplications(response.data.result.summary));
      } else {
        console.error("Failed to fetch job applications", response.status);
      }
    } catch (error) {
      console.error("Error fetching job applications", error);
    }
  };

  export const generateScores = async () => {
    // const API_URL = 'http://13.57.54.224:8080/v1/resume';
  
    try {
      const response = await axios.post(`${BACKEND_API_BASE_URL}/resume/job_test/evaluate`);
      return response.data;
    } catch (error) {
      // @ts-ignore
      throw new Error(`Failed to generate scores: ${error.message}`);
    }
  };