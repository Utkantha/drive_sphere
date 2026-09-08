import { useState } from 'react';
import type { FileItem } from '../types';
import './FileList.css';

interface FileListProps {
  files: FileItem[];
  onDelete: (id: string) => void;
  onDownload: (id: string) => void;
  onShare: (file: FileItem) => void;
  onNavigate: (id: string | null) => void;
  onRename: (id: string, newName: string) => void;
}

const FileList = ({ files, onDelete, onDownload, onShare, onNavigate, onRename }: FileListProps) => {
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editName, setEditName] = useState('');

  if (files.length === 0) {
    return <div className="empty-state">No files or folders here.</div>;
  }

  const handleEditStart = (file: FileItem) => {
    setEditingId(file._id);
    setEditName(file.name);
  };

  const handleEditSave = (id: string) => {
    if (editName.trim()) {
      onRename(id, editName.trim());
    }
    setEditingId(null);
  };

  const formatSize = (bytes?: number) => {
    if (!bytes) return '--';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
  };

  return (
    <div className="file-list">
      <table>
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
          {files.map(file => (
            <tr key={file._id}>
              <td>
                {editingId === file._id ? (
                  <div className="edit-mode">
                    <input 
                      type="text" 
                      value={editName}
                      onChange={(e) => setEditName(e.target.value)}
                      onKeyDown={(e) => e.key === 'Enter' && handleEditSave(file._id)}
                      autoFocus
                    />
                    <button onClick={() => handleEditSave(file._id)}>Save</button>
                    <button onClick={() => setEditingId(null)}>Cancel</button>
                  </div>
                ) : (
                  <div 
                    className={`file-name ${file.type === 'folder' ? 'folder-link' : ''}`}
                    onClick={() => file.type === 'folder' && onNavigate(file._id)}
                    style={{ cursor: file.type === 'folder' ? 'pointer' : 'default', display: 'flex', alignItems: 'center', gap: '8px' }}
                  >
                    <span className="icon">{file.type === 'folder' ? '📁' : '📄'}</span>
                    {file.name}
                  </div>
                )}
              </td>
              <td>{file.type}</td>
              <td>{formatSize(file.size)}</td>
              <td>{new Date(file.updatedAt).toLocaleDateString()}</td>
              <td className="actions">
                <button onClick={() => handleEditStart(file)}>Rename</button>
                <button onClick={() => onShare(file)}>Share</button>
                {file.type === 'file' && (
                  <button onClick={() => onDownload(file._id)}>Download</button>
                )}
                <button onClick={() => onDelete(file._id)} className="danger">Delete</button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
};

export default FileList;
