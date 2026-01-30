import axios from "axios";

export const api = axios.create({
  // With CRA "proxy" set, relative paths go to the backend in dev.
  baseURL: process.env.REACT_APP_API_BASE_URL || "",
  timeout: 15000,
});


