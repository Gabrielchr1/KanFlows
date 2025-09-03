// src/api/authService.ts
import apiClient from './axiosConfig';

type AuthData = {
  name?: string;
  email?: string;
  password?: string;
}

export const registerUser = (data: AuthData) => {
  return apiClient.post('/auth/register', data);
};

// FUNÇÃO DE LOGIN ADICIONADA
export const loginUser = (data: AuthData) => {
  return apiClient.post('/auth/login', data);
};