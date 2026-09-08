import { useState, useEffect } from 'react';
import { FiX, FiTrash2, FiRotateCw } from 'react-icons/fi';
import { formatDistanceToNow } from 'date-fns';
import { filesAPI } from '../services/api';
import type { FileItem } from '../types';
import './TrashModal.css';
import './Modal.css';

interface TrashModalProps {
  onClose: () => void;
  onRestore?: () => void;
}

const TrashModal = ({ onClose, onRestore }: TrashModalProps) => {
  const [trashItems, setTrashItems] = useState<FileItem[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadTrash();
  }, []);

  const loadTrash = async () => {
    try {
      setLoading(true);
      const response = await filesAPI.getTrash();
      if (response.success) {
        setTrashItems(response.files);
      }
    } catch (error) {
      console.error('Error loading trash:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleRestore = async (id: string) => {
    try {
      await filesAPI.restoreFile(id);
      loadTrash();
      if (onRestore) onRestore();
    } catch (error) {
      alert('Failed to restore file');
    }
  };

  const handlePermanentDelete = async (id: string) => {
    if (!window.confirm('Are you sure you want to permanently delete this item? This action cannot be undone.')) {
      return;
    }
    try {
      await filesAPI.deleteFile(id);
      loadTrash();
    } catch (error) {
      alert('Failed to delete file');
    }
  };

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-content trash-modal" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <h2>
            <FiTrash2 /> Trash
          </h2>
          <button className="modal-close" onClick={onClose}>
            <FiX />
          </button>
        </div>

        <div className="trash-content">
          {loading ? (
            <div className="loading">Loading trash...</div>
          ) : trashItems.length === 0 ? (
            <div className="empty-trash">
              <p>Trash is empty</p>
            </div>
          ) : (
            <div className="trash-list">
              {trashItems.map((item) => (
                <div key={item._id} className="trash-item">
                  <div className="trash-item-info">
                    <h4>{item.name}</h4>
                    <p className="trash-item-meta">
                      {item.type === 'folder' ? 'Folder' : 'File'} • Deleted{' '}
                      {formatDistanceToNow(new Date(item.deletedAt || item.updatedAt), {
                        addSuffix: true,
                      })}
                    </p>
                  </div>
                  <div className="trash-item-actions">
                    <button
                      className="btn-secondary"
                      onClick={() => handleRestore(item._id)}
                      title="Restore"
                    >
                      <FiRotateCw /> Restore
                    </button>
                    <button
                      className="btn-danger"
                      onClick={() => handlePermanentDelete(item._id)}
                      title="Delete Permanently"
                    >
                      <FiTrash2 /> Delete
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default TrashModal;

