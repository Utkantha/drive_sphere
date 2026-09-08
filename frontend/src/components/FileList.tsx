import { FiFile, FiFolder, FiDownload, FiTrash2, FiShare2, FiEdit2 } from 'react-icons/fi';
import { formatDistanceToNow } from 'date-fns';
import type { FileItem } from '../types';
import './FileList.css';

interface FileListProps {
  files: FileItem[];
  onDelete: (id: string) => void;
  onDownload: (id: string) => void;
  onShare: (file: FileItem) => void;
  onNavigate: (folderId: string | null) => void;
  onRename?: (id: string, newName: string) => void;
}

const FileList = ({ files, onDelete, onDownload, onShare, onNavigate, onRename }: FileListProps) => {
  const formatSize = (bytes?: number) => {
    if (!bytes) return '-';
    if (bytes < 1024) return bytes + ' B';
    if (bytes < 1024 * 1024) return (bytes / 1024).toFixed(2) + ' KB';
    if (bytes < 1024 * 1024 * 1024) return (bytes / (1024 * 1024)).toFixed(2) + ' MB';
    return (bytes / (1024 * 1024 * 1024)).toFixed(2) + ' GB';
  };

  const handleRename = (file: FileItem) => {
    const newName = prompt('Enter new name:', file.name);
    if (newName && newName.trim() && newName !== file.name && onRename) {
      onRename(file._id, newName.trim());
    }
  };

  if (files.length === 0) {
    return (
      <div className="file-list-empty">
        <p>No files or folders yet. Upload a file or create a folder to get started.</p>
      </div>
    );
  }

  return (
    <div className="file-list">
      <table className="file-table">
        <thead>
          <tr>
            <th>Name</th>
            <th>Type</th>
            <th>Size</th>
            <th>Modified</th>
            <th>Actions</th>
          </tr>
        </thead>
        <tbody>
          {files.map((file) => (
            <tr key={file._id} className="file-row">
              <td className="file-name-cell">
                <div className="file-name" onClick={() => file.type === 'folder' && onNavigate(file._id)}>
                  {file.type === 'folder' ? (
                    <FiFolder className="file-icon folder-icon" />
                  ) : (
                    <FiFile className="file-icon" />
                  )}
                  <span>{file.name}</span>
                </div>
              </td>
              <td>{file.type === 'folder' ? 'Folder' : file.mimeType || 'File'}</td>
              <td>{formatSize(file.size)}</td>
              <td>{formatDistanceToNow(new Date(file.updatedAt), { addSuffix: true })}</td>
              <td>
                <div className="file-actions">
                  {file.type === 'file' && (
                    <button
                      className="action-btn"
                      onClick={() => onDownload(file._id)}
                      title="Download"
                    >
                      <FiDownload />
                    </button>
                  )}
                  {onRename && (
                    <button
                      className="action-btn"
                      onClick={() => handleRename(file)}
                      title="Rename"
                    >
                      <FiEdit2 />
                    </button>
                  )}
                  <button
                    className="action-btn"
                    onClick={() => onShare(file)}
                    title="Share"
                  >
                    <FiShare2 />
                  </button>
                  <button
                    className="action-btn delete-btn"
                    onClick={() => onDelete(file._id)}
                    title="Delete"
                  >
                    <FiTrash2 />
                  </button>
                </div>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
};

export default FileList;

