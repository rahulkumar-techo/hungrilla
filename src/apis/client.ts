/*
✅ axios                 // HTTP client
✅ @tanstack/react-query // Server state management
✅ zustand               // Client state
✅ react-hook-form       // Forms
✅ zod                   // Validation
*/ 

import axios from "axios";

export const api = axios.create({
  baseURL: process.env.EXPO_PUBLIC_API_URL,
  timeout: 10000,
  headers: {
    "Content-Type": "application/json",
  },
});