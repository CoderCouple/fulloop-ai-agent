import axios from "axios";

export const BACKEND_API_BASE_URL = "https://api.fulloop.ai/v1";

export const JSON_CONTENT_TYPE = "application/json"; 

interface BackendBaseResponse {
    result: string;
    statusCode: number;
}

export const saveClientEmailForDemo = async (
    email:string
  ): Promise<BackendBaseResponse> => {
    console.log("Client demo email = {}", email);
    const options = {
      method: "POST",
      url: `${BACKEND_API_BASE_URL}/client/demo`,
      headers: {
        "Content-Type": JSON_CONTENT_TYPE,
      },
      data: {
        email
      },
    };
  
    try {
      const response = await axios.request(options);
      return response.data;
    } catch (error: unknown) {
      console.error("Error saving client email for demo:", error);
      if (axios.isAxiosError(error)) {
        console.error("Axios error message:", error.message);
        console.error("Axios error response:", error.response);
      } else {
        console.error("Unknown error:", error);
      }
      throw error;
    }
  };