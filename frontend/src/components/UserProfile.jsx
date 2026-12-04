import React, { useState, useEffect } from 'react';
import './UserProfile.css';

const API_BASE_URL = 'http://localhost:3000'; // Igazítsd a backend portjához

export default function UserProfile() {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [isEditing, setIsEditing] = useState(false);

  // Űrlap állapotok
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [selectedFile, setSelectedFile] = useState(null);
  const [previewUrl, setPreviewUrl] = useState(null);
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    fetchProfile();
  }, []);

  const fetchProfile = async () => {
    try {
      const response = await fetch(`${API_BASE_URL}/users/profile`, {
        credentials: 'include' // HttpOnly cookie-k küldése
      });
      if (!response.ok) throw new Error('Nem sikerült betölteni a profilt');
      const data = await response.json();
      setUser(data);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const openEditModal = () => {
    setName(user?.name || '');
    setPhone(user?.phone || '');
    setSelectedFile(null);
    setPreviewUrl(null);
    setError('');
    setIsEditing(true);
  };

  const closeEditModal = () => {
    if (previewUrl) URL.revokeObjectURL(previewUrl);
    setIsEditing(false);
    setError('');
  };

  const handleFileChange = (e) => {
    const file = e.target.files[0];
    if (!file) {
      setSelectedFile(null);
      setPreviewUrl(null);
      return;
    }

    const allowedTypes = ['image/jpeg', 'image/png', 'image/webp'];
    if (!allowedTypes.includes(file.type)) {
      setError('Csak JPG, PNG vagy WEBP formátum engedélyezett!');
      return;
    }

    if (file.size > 2 * 1024 * 1024) {
      setError('A fájl mérete maximum 2 MB lehet!');
      return;
    }

    setError('');
    setSelectedFile(file);
    setPreviewUrl(URL.createObjectURL(file));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!name.trim()) {
      setError('A név megadása kötelező!');
      return;
    }

    setSaving(true);
    setError('');

    const formData = new FormData();
    formData.append('name', name.trim());
    formData.append('phone', phone.trim());
    if (selectedFile) {
      formData.append('profilkep', selectedFile);
    }

    try {
      const response = await fetch(`${API_BASE_URL}/users/profile`, {
        method: 'PUT',
        credentials: 'include',
        body: formData
      });

      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.error || 'Hiba történt a mentés során');
      }

      setUser(data.user);
      closeEditModal();
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  };

  if (loading) return <div className="profile-page"><p>Betöltés...</p></div>;
  if (!user) return <div className="profile-page"><p className="error-text">{error || 'Nincs bejelentkezett felhasználó.'}</p></div>;

  const initialLetter = user.name ? user.name.charAt(0).toUpperCase() : '?';
  const currentImageUrl = user.profileimage ? `${API_BASE_URL}/images/${user.profileimage}` : null;

  return (
    <div className="profile-page">
      {/* Navigációs sáv */}
      <header className="navbar">
        <div className="navbar-brand">Logo</div>
        <nav className="navbar-links">
          <a href="#home">Főoldal</a>
          <a href="#profile" className="active">Profil</a>
          <a href="#settings">Beállítások</a>
        </nav>
      </header>

      {/* Fő tartalom */}
      <main className="profile-container">
        <h1 className="page-title">Felhasználói profil</h1>

        <div className="profile-card">
          <div className="profile-header">
            <div className="profile-identity">
              {currentImageUrl ? (
                <img src={currentImageUrl} alt={user.name} className="avatar-image" />
              ) : (
                <div className="avatar-circle">{initialLetter}</div>
              )}
              <div>
                <h2 className="user-name">{user.name}</h2>
                <p className="user-email">{user.email}</p>
              </div>
            </div>

            <button type="button" className="btn-primary" onClick={openEditModal}>
              Szerkesztés
            </button>
          </div>

          <hr className="divider" />

          <div className="profile-details">
            <span className="detail-label">Telefonszám:</span>
            <p className="detail-value">{user.phone || 'Nincs megadva'}</p>
          </div>
        </div>
      </main>

      {/* Szerkesztő modális ablak */}
      {isEditing && (
        <div className="modal-backdrop">
          <div className="modal-card">
            <div className="modal-user-header">
              <div className="modal-avatar-wrapper">
                {previewUrl || currentImageUrl ? (
                  <img
                    src={previewUrl || currentImageUrl}
                    alt="Előnézet"
                    className="modal-avatar-img"
                  />
                ) : (
                  <div className="modal-avatar-placeholder">
                    <svg viewBox="0 0 24 24" fill="currentColor" width="36" height="36">
                      <path d="M12 12c2.7 0 4.8-2.1 4.8-4.8S14.7 2.4 12 2.4 7.2 4.5 7.2 7.2 9.3 12 12 12zm0 2.4c-3.2 0-9.6 1.6-9.6 4.8v2.4h19.2v-2.4c0-3.2-6.4-4.8-9.6-4.8z" />
                    </svg>
                  </div>
                )}
              </div>
              <div>
                <h3 className="modal-user-name">{user.name}</h3>
                <p className="modal-user-email">
                  {user.email} {user.role ? `(${user.role})` : ''}
                </p>
              </div>
            </div>

            {error && <div className="alert-error">{error}</div>}

            <form onSubmit={handleSubmit} className="edit-form">
              <div className="form-group">
                <label htmlFor="name">Név *</label>
                <input
                  id="name"
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  required
                />
              </div>

              <div className="form-group">
                <label htmlFor="phone">Telefonszám</label>
                <input
                  id="phone"
                  type="text"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                />
              </div>

              <div className="form-group">
                <label htmlFor="profilkep">Új profilkép (JPG, PNG, WEBP, max. 2 MB)</label>
                <input
                  id="profilkep"
                  type="file"
                  accept="image/jpeg,image/png,image/webp"
                  onChange={handleFileChange}
                  className="file-input"
                />
              </div>

              <div className="modal-actions">
                <button type="submit" className="btn-save" disabled={saving}>
                  {saving ? 'Mentés...' : 'Mentés'}
                </button>
                <button type="button" className="btn-cancel" onClick={closeEditModal} disabled={saving}>
                  Mégse
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}