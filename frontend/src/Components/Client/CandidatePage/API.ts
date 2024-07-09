import { BASE_URL_PYTHON } from "@src/Shared/const";
import axios from "axios";

export interface CodingTabDataType {
  code: string;
  conversation: {
    value: string;
    time: string;
    role: string;
  }[];
}

export const getCodingTabData = async (user_id: string) => {
  try {
    const response = await axios.get<CodingTabDataType>(
      `${BASE_URL_PYTHON}/coding/interview?usr_id=${user_id}`
    );
    return response.data;
  } catch (error) {
    console.error(`unable to get coding tab data: ${error}`);
  }
};
