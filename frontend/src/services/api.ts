import axios from 'axios';
import type { AuthResponse, FileItem, Share, ApiResponse } from '../types';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

const api = axios.create({
  baseURL: API_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Add token to requests
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// Handle 401 errors
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem('token');
      localStorage.removeItem('user');
      window.location.href = '/login';
    }
    return Promise.reject(error);
  }
);

// Auth API
export const authAPI = {
  register: async (name: string, email: string, password: string): Promise<AuthResponse> => {
    const response = await api.post('/auth/register', { name, email, password });
    return response.data;
  },
  login: async (email: string, password: string): Promise<AuthResponse> => {
    const response = await api.post('/auth/login', { email, password });
    return response.data;
  },
  getMe: async (): Promise<{ success: boolean; user: any }> => {
    const response = await api.get('/auth/me');
    return response.data;
  },
};

// Files API
export const filesAPI = {
  getFiles: async (parentId?: string | null): Promise<{ success: boolean; files: FileItem[] }> => {
    const params = parentId ? { parentId } : {};
    const response = await api.get('/files', { params });
    return response.data;
  },
  getFile: async (id: string): Promise<{ success: boolean; file: FileItem }> => {
    const response = await api.get(`/files/${id}`);
    return response.data;
  },
  uploadFile: async (file: File, parentId?: string | null, name?: string): Promise<{ success: boolean; file: FileItem }> => {
    const formData = new FormData();
    formData.append('file', file);
    if (parentId) formData.append('parentId', parentId);
    if (name) formData.append('name', name);
    const response = await api.post('/files/upload', formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    });
    return response.data;
  },
  createFolder: async (name: string, parentId?: string | null): Promise<{ success: boolean; file: FileItem }> => {
    const response = await api.post('/files/folder', { name, parentId });
    return response.data;
  },
  updateFile: async (id: string, name: string): Promise<{ success: boolean; file: FileItem }> => {
    const response = await api.put(`/files/${id}`, { name });
    return response.data;
  },
  deleteFile: async (id: string): Promise<ApiResponse> => {
    const response = await api.delete(`/files/${id}`);
    return response.data;
  },
  restoreFile: async (id: string): Promise<{ success: boolean; file: FileItem }> => {
    const response = await api.post(`/files/${id}/restore`);
    return response.data;
  },
  getTrash: async (): Promise<{ success: boolean; files: FileItem[] }> => {
    const response = await api.get('/files/trash/all');
    return response.data;
  },
  downloadFile: async (id: string): Promise<void> => {
    const response = await api.get(`/files/${id}/download`, {
      responseType: 'blob',
    });
    const url = window.URL.createObjectURL(new Blob([response.data]));
    const link = document.createElement('a');
    link.href = url;
    const contentDisposition = response.headers['content-disposition'];
    const fileName = contentDisposition
      ? contentDisposition.split('filename=')[1].replace(/"/g, '')
      : 'download';
    link.setAttribute('download', fileName);
    document.body.appendChild(link);
    link.click();
    link.remove();
  },
};

// Shares API
export const sharesAPI = {
  shareWithUser: async (
    fileId: string,
    email: string,
    permissions?: Partial<Share['permissions']>
  ): Promise<{ success: boolean; share: Share }> => {
    const response = await api.post('/shares/user', { fileId, email, permissions });
    return response.data;
  },
  createPublicLink: async (
    fileId: string,
    password?: string,
    expiresIn?: number
  ): Promise<{ success: boolean; share: Share }> => {
    const response = await api.post('/shares/public', { fileId, password, expiresIn });
    return response.data;
  },
  getSharedWithMe: async (): Promise<{ success: boolean; shares: Share[] }> => {
    const response = await api.get('/shares/shared-with-me');
    return response.data;
  },
  getMyShares: async (): Promise<{ success: boolean; shares: Share[] }> => {
    const response = await api.get('/shares/my-shares');
    return response.data;
  },
  accessSharedFile: async (token: string, password?: string): Promise<{ success: boolean; file: FileItem; share: any }> => {
    const params = password ? { password } : {};
    const response = await api.get(`/shares/access/${token}`, { params });
    return response.data;
  },
  updateShare: async (id: string, permissions: Partial<Share['permissions']>): Promise<{ success: boolean; share: Share }> => {
    const response = await api.put(`/shares/${id}`, { permissions });
    return response.data;
  },
  revokeShare: async (id: string): Promise<ApiResponse> => {
    const response = await api.delete(`/shares/${id}`);
    return response.data;
  },
};

// Audit API
export const auditAPI = {
  getLogs: async (page = 1, limit = 50, action?: string, resourceType?: string): Promise<any> => {
    const params: any = { page, limit };
    if (action) params.action = action;
    if (resourceType) params.resourceType = resourceType;
    const response = await api.get('/audit', { params });
    return response.data;
  },
  getResourceLogs: async (resourceId: string): Promise<{ success: boolean; logs: any[] }> => {
    const response = await api.get(`/audit/resource/${resourceId}`);
    return response.data;
  },
};

export default api;

