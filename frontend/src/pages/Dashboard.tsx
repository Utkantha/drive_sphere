import { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { filesAPI, sharesAPI } from '../services/api';
import FileList from '../components/FileList';
import FileUpload from '../components/FileUpload';
import ShareModal from '../components/ShareModal';
import CreateFolderModal from '../components/CreateFolderModal';
import TrashModal from '../components/TrashModal';
import type { FileItem, Share } from '../types';
import './Dashboard.css';

const Dashboard = () => {
  const { user, logout } = useAuth();
  const [files, setFiles] = useState<FileItem[]>([]);
  const [currentFolder, setCurrentFolder] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [selectedFile, setSelectedFile] = useState<FileItem | null>(null);
  const [showShareModal, setShowShareModal] = useState(false);
  const [showFolderModal, setShowFolderModal] = useState(false);
  const [showTrashModal, setShowTrashModal] = useState(false);
  const [sharedFiles, setSharedFiles] = useState<Share[]>([]);
  const [activeTab, setActiveTab] = useState<'my-files' | 'shared'>('my-files');

  useEffect(() => {
    loadFiles();
    loadSharedFiles();
  }, [currentFolder]);

  const loadFiles = async () => {
    try {
      setLoading(true);
      const response = await filesAPI.getFiles(currentFolder);
      if (response.success) {
        setFiles(response.files);
      }
    } catch (error) {
      console.error('Error loading files:', error);
    } finally {
      setLoading(false);
    }
  };

  const loadSharedFiles = async () => {
    try {
      const response = await sharesAPI.getSharedWithMe();
      if (response.success) {
        setSharedFiles(response.shares);
      }
    } catch (error) {
      console.error('Error loading shared files:', error);
    }
  };

  const handleFileUpload = async (file: File) => {
    try {
      await filesAPI.uploadFile(file, currentFolder);
      loadFiles();
    } catch (error) {
      console.error('Error uploading file:', error);
      alert('Failed to upload file');
    }
  };

  const handleCreateFolder = async (name: string) => {
    try {
      await filesAPI.createFolder(name, currentFolder);
      loadFiles();
      setShowFolderModal(false);
    } catch (error: any) {
      alert(error.response?.data?.message || 'Failed to create folder');
    }
  };

  const handleDelete = async (id: string) => {
    if (!window.confirm('Are you sure you want to delete this item?')) return;
    try {
      await filesAPI.deleteFile(id);
      loadFiles();
    } catch (error) {
      alert('Failed to delete file');
    }
  };

  const handleDownload = async (id: string) => {
    try {
      await filesAPI.downloadFile(id);
    } catch (error) {
      alert('Failed to download file');
    }
  };

  const handleRename = async (id: string, newName: string) => {
    try {
      await filesAPI.updateFile(id, newName);
      loadFiles();
    } catch (error: any) {
      alert(error.response?.data?.message || 'Failed to rename file');
    }
  };

  const handleShare = (file: FileItem) => {
    setSelectedFile(file);
    setShowShareModal(true);
  };

  const handleNavigate = (folderId: string | null) => {
    setCurrentFolder(folderId);
  };

  const handleBack = () => {
    setCurrentFolder(null);
  };

  return (
    <div className="dashboard">
      <header className="dashboard-header">
        <div className="header-left">
          <h1>Cloud Drive</h1>
        </div>
        <div className="header-right">
          <span className="user-name">{user?.name}</span>
          <button onClick={logout} className="btn-logout">
            Logout
          </button>
        </div>
      </header>

      <div className="dashboard-content">
        <div className="sidebar">
          <button
            className={`sidebar-item ${activeTab === 'my-files' ? 'active' : ''}`}
            onClick={() => setActiveTab('my-files')}
          >
            My Files
          </button>
          <button
            className={`sidebar-item ${activeTab === 'shared' ? 'active' : ''}`}
            onClick={() => setActiveTab('shared')}
          >
            Shared with Me
          </button>
          <button className="sidebar-item" onClick={() => setShowTrashModal(true)}>
            Trash
          </button>
        </div>

        <div className="main-content">
          {activeTab === 'my-files' && (
            <>
              <div className="toolbar">
                <FileUpload onUpload={handleFileUpload} />
                <button className="btn-secondary" onClick={() => setShowFolderModal(true)}>
                  New Folder
                </button>
                {currentFolder && (
                  <button className="btn-secondary" onClick={handleBack}>
                    ← Back
                  </button>
                )}
              </div>

              {loading ? (
                <div className="loading">Loading files...</div>
              ) : (
                <FileList
                  files={files}
                  onDelete={handleDelete}
                  onDownload={handleDownload}
                  onShare={handleShare}
                  onNavigate={handleNavigate}
                  onRename={handleRename}
                />
              )}
            </>
          )}

          {activeTab === 'shared' && (
            <div className="shared-files">
              <h2>Shared with Me</h2>
              {sharedFiles.length === 0 ? (
                <p className="empty-state">No files shared with you yet.</p>
              ) : (
                <div className="shared-list">
                  {sharedFiles.map((share) => (
                    <div key={share._id} className="shared-item">
                      <div className="shared-info">
                        <h3>{share.fileId.name}</h3>
                        <p>Shared by {share.sharedBy.name}</p>
                        <div className="permissions">
                          {share.permissions.read && <span>Read</span>}
                          {share.permissions.write && <span>Write</span>}
                          {share.permissions.delete && <span>Delete</span>}
                          {share.permissions.share && <span>Share</span>}
                        </div>
                      </div>
                      {share.fileId.type === 'file' && (
                        <button
                          className="btn-primary"
                          onClick={() => handleDownload(share.fileId._id)}
                        >
                          Download
                        </button>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>
      </div>

      {showShareModal && selectedFile && (
        <ShareModal
          file={selectedFile}
          onClose={() => {
            setShowShareModal(false);
            setSelectedFile(null);
          }}
          onSuccess={() => {
            loadSharedFiles();
          }}
        />
      )}

      {showFolderModal && (
        <CreateFolderModal
          onClose={() => setShowFolderModal(false)}
          onCreate={handleCreateFolder}
        />
      )}

      {showTrashModal && (
        <TrashModal
          onClose={() => setShowTrashModal(false)}
          onRestore={() => {
            loadFiles();
            setShowTrashModal(false);
          }}
        />
      )}
    </div>
  );
};

export default Dashboard;

