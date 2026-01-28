import axios from "axios";

const ragApi = axios.create({
  baseURL: "http://localhost:8000/api/rag/",
});

export const searchKB = async (query) => {
  const res = await ragApi.post("search/", { query });
  return res.data;
};
