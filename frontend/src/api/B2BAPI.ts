import axios from "axios";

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
