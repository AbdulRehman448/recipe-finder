
import axios from "axios";

const api = axios.create({
  baseURL: "/api/proxy",
  timeout: 30000,
});

export default api;
