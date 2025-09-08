// src/api.js
import axios from "axios";

const BASE_URL = "https://localhost:7025";

export const api = axios.create({
  baseURL: BASE_URL,
  withCredentials: true, 
  headers: {
    "Content-Type": "application/json",
  },
});
