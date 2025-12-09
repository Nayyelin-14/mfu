import { axiosInstance } from "@/apicalls/axiosInstance";

export const dataCount = async () => {
  try {
    const response = await axiosInstance.get("/totalDatas");
    return response.data;
  } catch (error) {
    return error;
  }
};

export const exportData = async (userId) => {
  console.log(userId);
  try {
    const response = await axiosInstance.get("/data/export-data", {
      params: { userId },
      responseType: "blob",
    });
    return response;
  } catch (error) {
    return error;
  }
};
