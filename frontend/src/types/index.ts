export interface User {
  id: string;
  name: string;
  email: string;
}

export interface FileItem {
  _id: string;
  name: string;
  type: 'file' | 'folder';
  mimeType?: string;
  size?: number;
  path?: string;
  parentId?: string | null;
  ownerId: string;
  isDeleted: boolean;
  deletedAt?: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface Share {
  _id: string;
  fileId: FileItem;
  sharedBy: User;
  sharedWith?: User;
  email?: string;
  token: string;
  type: 'user' | 'public';
  permissions: {
    read: boolean;
    write: boolean;
    delete: boolean;
    share: boolean;
  };
  password?: string;
  expiresAt?: string | null;
  isActive: boolean;
  createdAt: string;
}

export interface AuthResponse {
  success: boolean;
  token: string;
  user: User;
}

export interface ApiResponse<T> {
  success: boolean;
  message?: string;
  [key: string]: any;
}

