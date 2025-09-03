// src/api/spaceService.ts
import apiClient from './axiosConfig';

export const getSpaces = () => apiClient.get('/spaces');

export const createSpace = (data: any) => apiClient.post('/spaces', data);


