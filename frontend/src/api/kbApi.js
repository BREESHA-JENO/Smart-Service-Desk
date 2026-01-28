import axios from "axios";

const kbApi = axios.create({
  baseURL: "http://localhost:8000/api/kb/",
});

export const getFaqs = async () => {
  const res = await kbApi.get("faqs/");
  return res.data;
};

export const getKB = async () => {
  const res = await kbApi.get("kb/");
  return res.data;
};

export default kbApi;
