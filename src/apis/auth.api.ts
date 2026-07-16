import { api } from "./client";

export interface LoginRequest {
  email: string;
  password: string;
}

export interface LoginResponse {
  accessToken: string;
  refreshToken: string;
}



export interface RegisterRequest {
name:string;
username:string;
role:string;
phone:number
}

export const login = async (payload: LoginRequest) => {
  const { data } = await api.post<LoginResponse>("/auth/login", payload);
  return data;
};
export const register = async (payload: RegisterRequest) => {
  const { data } = await api.post<LoginResponse>("/auth/signup", payload);
  return data;
};