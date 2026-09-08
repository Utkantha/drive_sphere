import { useState, useEffect } from 'react';
import { FiX, FiLink, FiMail, FiLock, FiClock } from 'react-icons/fi';
import { sharesAPI } from '../services/api';
import type { FileItem, Share } from '../types';
import './ShareModal.css';
import './Modal.css';

interface ShareModalProps {
  file: FileItem;
  onClose: () => void;
  onSuccess?: () => void;
}

const ShareModal = ({ file, onClose, onSuccess }: ShareModalProps) => {
  const [activeTab, setActiveTab] = useState<'user' | 'public'>('user');
  const [email, setEmail] = useState('');
  const [permissions, setPermissions] = useState({
    read: true,
    write: false,
    delete: false,
    share: false,
  });
  const [publicPassword, setPublicPassword] = useState('');
  const [expiresIn, setExpiresIn] = useState<number | ''>('');
  const [publicLink, setPublicLink] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [myShares, setMyShares] = useState<Share[]>([]);

  useEffect(() => {
    loadMyShares();
  }, []);

  const loadMyShares = async () => {
    try {
      const response = await sharesAPI.getMyShares();
      if (response.success) {
        const fileShares = response.shares.filter(
          (share: Share) => share.fileId._id === file._id && share.isActive
        );
        setMyShares(fileShares);
      }
    } catch (error) {
      console.error('Error loading shares:', error);
    }
  };

  const handleShareWithUser = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      const response = await sharesAPI.shareWithUser(file._id, email, permissions);
      if (response.success) {
        setEmail('');
        loadMyShares();
        if (onSuccess) onSuccess();
      }
    } catch (err: any) {
      setError(err.response?.data?.message || 'Failed to share file');
    } finally {
      setLoading(false);
    }
  };

  const handleCreatePublicLink = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      const expiresInSeconds = expiresIn ? Number(expiresIn) * 86400 : undefined; // Convert days to seconds
      const response = await sharesAPI.createPublicLink(
        file._id,
        publicPassword || undefined,
        expiresInSeconds
      );
      if (response.success) {
        const frontendUrl = import.meta.env.VITE_FRONTEND_URL || window.location.origin;
        setPublicLink(`${frontendUrl}/shared/${response.share.token}`);
        setPublicPassword('');
        setExpiresIn('');
        loadMyShares();
        if (onSuccess) onSuccess();
      }
    } catch (err: any) {
      setError(err.response?.data?.message || 'Failed to create public link');
    } finally {
      setLoading(false);
    }
  };

  const handleRevokeShare = async (shareId: string) => {
    if (!window.confirm('Are you sure you want to revoke this share?')) return;

    try {
      await sharesAPI.revokeShare(shareId);
      loadMyShares();
      if (onSuccess) onSuccess();
    } catch (error) {
      alert('Failed to revoke share');
    }
  };

  const copyToClipboard = (text: string) => {
    navigator.clipboard.writeText(text);
    alert('Link copied to clipboard!');
  };

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-content share-modal" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <h2>Share: {file.name}</h2>
          <button className="modal-close" onClick={onClose}>
            <FiX />
          </button>
        </div>

        <div className="share-tabs">
          <button
            className={`tab ${activeTab === 'user' ? 'active' : ''}`}
            onClick={() => setActiveTab('user')}
          >
            <FiMail /> Share with User
          </button>
          <button
            className={`tab ${activeTab === 'public' ? 'active' : ''}`}
            onClick={() => setActiveTab('public')}
          >
            <FiLink /> Public Link
          </button>
        </div>

        {error && <div className="error-message">{error}</div>}

        {activeTab === 'user' && (
          <div className="share-content">
            <form onSubmit={handleShareWithUser}>
              <div className="form-group">
                <label>Email Address</label>
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="user@example.com"
                  required
                />
              </div>

              <div className="form-group">
                <label>Permissions</label>
                <div className="permissions-grid">
                  <label className="permission-item">
                    <input
                      type="checkbox"
                      checked={permissions.read}
                      onChange={(e) => setPermissions({ ...permissions, read: e.target.checked })}
                    />
                    Read
                  </label>
                  <label className="permission-item">
                    <input
                      type="checkbox"
                      checked={permissions.write}
                      onChange={(e) => setPermissions({ ...permissions, write: e.target.checked })}
                    />
                    Write
                  </label>
                  <label className="permission-item">
                    <input
                      type="checkbox"
                      checked={permissions.delete}
                      onChange={(e) => setPermissions({ ...permissions, delete: e.target.checked })}
                    />
                    Delete
                  </label>
                  <label className="permission-item">
                    <input
                      type="checkbox"
                      checked={permissions.share}
                      onChange={(e) => setPermissions({ ...permissions, share: e.target.checked })}
                    />
                    Share
                  </label>
                </div>
              </div>

              <button type="submit" className="btn-primary" disabled={loading}>
                {loading ? 'Sharing...' : 'Share'}
              </button>
            </form>
          </div>
        )}

        {activeTab === 'public' && (
          <div className="share-content">
            {publicLink ? (
              <div className="public-link-result">
                <p>Public link created successfully!</p>
                <div className="link-display">
                  <input type="text" value={publicLink} readOnly />
                  <button className="btn-secondary" onClick={() => copyToClipboard(publicLink)}>
                    Copy
                  </button>
                </div>
                <button className="btn-secondary" onClick={() => setPublicLink(null)}>
                  Create Another Link
                </button>
              </div>
            ) : (
              <form onSubmit={handleCreatePublicLink}>
                <div className="form-group">
                  <label>
                    <FiLock /> Password (Optional)
                  </label>
                  <input
                    type="password"
                    value={publicPassword}
                    onChange={(e) => setPublicPassword(e.target.value)}
                    placeholder="Leave empty for no password"
                  />
                </div>

                <div className="form-group">
                  <label>
                    <FiClock /> Expires In (Days, Optional)
                  </label>
                  <input
                    type="number"
                    value={expiresIn}
                    onChange={(e) => setExpiresIn(e.target.value ? Number(e.target.value) : '')}
                    placeholder="Leave empty for no expiration"
                    min="1"
                  />
                </div>

                <button type="submit" className="btn-primary" disabled={loading}>
                  {loading ? 'Creating...' : 'Create Public Link'}
                </button>
              </form>
            )}
          </div>
        )}

        {myShares.length > 0 && (
          <div className="existing-shares">
            <h3>Active Shares</h3>
            <div className="shares-list">
              {myShares.map((share) => (
                <div key={share._id} className="share-item">
                  <div className="share-info">
                    <p>
                      <strong>
                        {share.type === 'user'
                          ? share.email || share.sharedWith?.email
                          : 'Public Link'}
                      </strong>
                    </p>
                    <div className="share-permissions">
                      {share.permissions.read && <span>Read</span>}
                      {share.permissions.write && <span>Write</span>}
                      {share.permissions.delete && <span>Delete</span>}
                      {share.permissions.share && <span>Share</span>}
                    </div>
                    {share.expiresAt && (
                      <p className="expires-at">
                        Expires: {new Date(share.expiresAt).toLocaleDateString()}
                      </p>
                    )}
                  </div>
                  <button
                    className="btn-danger"
                    onClick={() => handleRevokeShare(share._id)}
                  >
                    Revoke
                  </button>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default ShareModal;

