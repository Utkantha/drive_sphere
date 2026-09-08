import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { FiDownload, FiLock, FiFile } from 'react-icons/fi';
import { sharesAPI, filesAPI } from '../services/api';
import { useAuth } from '../context/AuthContext';
import type { FileItem } from '../types';
import './SharedFile.css';

const SharedFile = () => {
  const { token } = useParams<{ token: string }>();
  const navigate = useNavigate();
  const { user } = useAuth();
  const [file, setFile] = useState<FileItem | null>(null);
  const [loading, setLoading] = useState(true);
  const [password, setPassword] = useState('');
  const [requiresPassword, setRequiresPassword] = useState(false);
  const [error, setError] = useState('');
  const [permissions, setPermissions] = useState<any>(null);

  useEffect(() => {
    if (token) {
      loadSharedFile();
    }
  }, [token]);

  const loadSharedFile = async (providedPassword?: string) => {
    try {
      setLoading(true);
      setError('');
      const response = await sharesAPI.accessSharedFile(token!, providedPassword || password);
      if (response.success) {
        setFile(response.file);
        setPermissions(response.share.permissions);
        setRequiresPassword(false);
      }
    } catch (err: any) {
      if (err.response?.status === 401 && err.response?.data?.requiresPassword) {
        setRequiresPassword(true);
      } else {
        setError(err.response?.data?.message || 'Failed to load shared file');
      }
    } finally {
      setLoading(false);
    }
  };

  const handlePasswordSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    loadSharedFile();
  };

  const handleDownload = async () => {
    if (!file || file.type === 'folder') return;

    try {
      const apiUrl = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';
      const url = `${apiUrl}/shares/access/${token}/download${password ? `?password=${encodeURIComponent(password)}` : ''}`;
      
      const headers: HeadersInit = {};
      const authToken = localStorage.getItem('token');
      if (authToken) {
        headers.Authorization = `Bearer ${authToken}`;
      }

      const response = await fetch(url, { headers });
      
      if (response.ok) {
        const blob = await response.blob();
        const downloadUrl = window.URL.createObjectURL(blob);
        const link = document.createElement('a');
        link.href = downloadUrl;
        link.setAttribute('download', file.name);
        document.body.appendChild(link);
        link.click();
        link.remove();
        window.URL.revokeObjectURL(downloadUrl);
      } else {
        const errorData = await response.json();
        alert(errorData.message || 'Failed to download file');
      }
    } catch (error) {
      alert('Failed to download file');
    }
  };

  if (loading) {
    return (
      <div className="shared-file-container">
        <div className="loading">Loading shared file...</div>
      </div>
    );
  }

  if (error && !requiresPassword) {
    return (
      <div className="shared-file-container">
        <div className="error-message">{error}</div>
        <button className="btn-primary" onClick={() => navigate('/login')}>
          Go to Login
        </button>
      </div>
    );
  }

  if (requiresPassword) {
    return (
      <div className="shared-file-container">
        <div className="password-prompt">
          <FiLock className="lock-icon" />
          <h2>Password Required</h2>
          <p>This shared file is protected with a password.</p>
          <form onSubmit={handlePasswordSubmit}>
            <div className="form-group">
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Enter password"
                required
                autoFocus
              />
            </div>
            <button type="submit" className="btn-primary">
              Access File
            </button>
          </form>
        </div>
      </div>
    );
  }

  return (
    <div className="shared-file-container">
      <div className="shared-file-content">
        <div className="file-preview">
          <FiFile className="file-icon-large" />
          <h2>{file?.name}</h2>
          <p className="file-meta">
            {file?.type === 'folder' ? 'Folder' : `File • ${(file?.size || 0) / 1024} KB`}
          </p>
        </div>

        {permissions && (
          <div className="permissions-info">
            <h3>Your Permissions:</h3>
            <div className="permissions-badges">
              {permissions.read && <span className="badge">Read</span>}
              {permissions.write && <span className="badge">Write</span>}
              {permissions.delete && <span className="badge">Delete</span>}
              {permissions.share && <span className="badge">Share</span>}
            </div>
          </div>
        )}

        {file?.type === 'file' && permissions?.read && (
          <button className="btn-primary download-btn" onClick={handleDownload}>
            <FiDownload /> Download File
          </button>
        )}

        {!user && (
          <div className="login-prompt">
            <p>Want to manage your files?</p>
            <button className="btn-secondary" onClick={() => navigate('/login')}>
              Sign In
            </button>
          </div>
        )}
      </div>
    </div>
  );
};

export default SharedFile;

