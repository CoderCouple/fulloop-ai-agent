import axios from "axios";
import { ENV_MODES } from "@src/Shared/const";

const MODE = import.meta.env.VITE_MODE || "";
const isDevMode = MODE === ENV_MODES.DEV;

export const BACKEND_API_BASE_URL = isDevMode ? "https://api.fulloop.ai/v1" : "https://api.preptor.ai/v1";

export const JSON_CONTENT_TYPE = "application/json"; 

interface BackendBaseResponse {
    result: string;
    statusCode: number;
}

export const saveClientEmailForDemo = async (
  email: string,
  name?: string,
  mobileNumber?: string,
  role?: string
): Promise<BackendBaseResponse> => {
  console.log("Client demo email = {}", email);
  const options = {
    method: "POST",
    url: `${BACKEND_API_BASE_URL}/client/demo`,
    headers: {
      "Content-Type": JSON_CONTENT_TYPE,
    },
    data: {
      email,
      name,
      mobileNumber,
      role,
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