import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext.jsx';
import { useToast } from '../context/ToastContext.jsx';
import { Download, User, Phone, Mail, Key } from 'lucide-react';

const ProfileSettings = () => {
  const { user, updateProfile } = useAuth();
  const { addToast } = useToast();

  const [profileName, setProfileName] = useState(user?.name || '');
  const [profilePhone, setProfilePhone] = useState(user?.phone || '');
  const [profilePassword, setProfilePassword] = useState('');
  const [profileImage, setProfileImage] = useState(user?.profileImage || '');
  const [savingProfile, setSavingProfile] = useState(false);

  const handleImageUpload = (e) => {
    const file = e.target.files[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setProfileImage(reader.result);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleProfileSubmit = async (e) => {
    e.preventDefault();
    setSavingProfile(true);

    const payload = {
      name: profileName,
      phone: profilePhone
    };
    if (profileImage) payload.profileImage = profileImage;
    if (profilePassword) payload.password = profilePassword;

    const res = await updateProfile(payload);
    setSavingProfile(false);

    if (res.success) {
      addToast('Profile updated successfully!', 'success');
      setProfilePassword('');
    } else {
      addToast(res.message, 'error');
    }
  };

  return (
    <div className="tab-panel animate-fade-in">
      <h2>My Profile Settings</h2>
      <p className="text-secondary mt-1">Keep your contact coordinates and dashboard details up to date.</p>

      <form onSubmit={handleProfileSubmit} className="profile-form glass mt-6">
        <div className="profile-image-section">
          <div className="avatar-edit-container">
            {profileImage ? (
              <img src={profileImage} alt={user?.name} className="avatar-edit" />
            ) : (
              <div className="avatar-edit-placeholder">{profileName[0]?.toUpperCase() || 'U'}</div>
            )}
            <label htmlFor="avatar-file-edit" className="avatar-upload-btn flex-center">
              <Download size={14} />
            </label>
            <input
              type="file"
              id="avatar-file-edit"
              accept="image/*"
              onChange={handleImageUpload}
              style={{ display: 'none' }}
            />
          </div>
          <div className="avatar-hints">
            <h4>Change Profile Picture</h4>
            <p>JPG or PNG files under 2MB supported.</p>
          </div>
        </div>

        <div className="form-grid">
          <div className="form-group">
            <label className="form-label">Full Name</label>
            <div className="form-input-wrapper">
              <User size={18} className="input-icon" />
              <input
                type="text"
                className="form-input with-icon"
                value={profileName}
                onChange={(e) => setProfileName(e.target.value)}
                required
              />
            </div>
          </div>

          <div className="form-group">
            <label className="form-label">Phone Number</label>
            <div className="form-input-wrapper">
              <Phone size={18} className="input-icon" />
              <input
                type="tel"
                className="form-input with-icon"
                value={profilePhone}
                onChange={(e) => setProfilePhone(e.target.value)}
                required
              />
            </div>
          </div>

          <div className="form-group">
            <label className="form-label">Email Address (Non-editable)</label>
            <div className="form-input-wrapper">
              <Mail size={18} className="input-icon" />
              <input
                type="email"
                className="form-input with-icon"
                value={user?.email || ''}
                disabled
              />
            </div>
          </div>

          <div className="form-group">
            <label className="form-label">Update Password (Leave blank to keep current)</label>
            <div className="form-input-wrapper">
              <Key size={18} className="input-icon" />
              <input
                type="password"
                className="form-input with-icon"
                placeholder="New Password (min 6 characters)"
                value={profilePassword}
                onChange={(e) => setProfilePassword(e.target.value)}
                minLength={6}
              />
            </div>
          </div>
        </div>

        <button type="submit" className="btn btn-primary mt-4" disabled={savingProfile}>
          {savingProfile ? 'Saving Details...' : 'Save Profile Changes'}
        </button>
      </form>

      <style>{`
        .profile-form {
          border-radius: var(--radius-lg);
          border: 1px solid var(--border-color);
          padding: 2.25rem 2rem;
        }

        .profile-image-section {
          display: flex;
          align-items: center;
          gap: 1.5rem;
          margin-bottom: 2rem;
        }

        .avatar-edit-container {
          position: relative;
          width: 72px;
          height: 72px;
          border-radius: 50%;
          border: 2px solid var(--primary);
          padding: 2px;
        }

        .avatar-edit {
          width: 100%;
          height: 100%;
          border-radius: 50%;
          object-fit: cover;
        }

        .avatar-edit-placeholder {
          width: 100%;
          height: 100%;
          border-radius: 50%;
          background: linear-gradient(135deg, var(--primary), var(--accent));
          color: white;
          display: flex;
          align-items: center;
          justify-content: center;
          font-weight: 700;
          font-size: 1.5rem;
        }

        .avatar-upload-btn {
          position: absolute;
          bottom: 0;
          right: 0;
          width: 24px;
          height: 24px;
          border-radius: 50%;
          background-color: var(--primary);
          color: white;
          border: 2.5px solid var(--bg-secondary);
          cursor: pointer;
        }

        .avatar-hints h4 {
          font-size: 1rem;
          font-weight: 700;
        }

        .avatar-hints p {
          font-size: 0.8rem;
          color: var(--text-muted);
        }

        .form-grid {
          display: grid;
          grid-template-columns: 1fr 1fr;
          gap: 1.25rem;
          margin-bottom: 1.5rem;
        }

        @media (max-width: 640px) {
          .form-grid {
            grid-template-columns: 1fr;
          }
        }

        .form-input-wrapper {
          position: relative;
          display: flex;
          align-items: center;
        }

        .form-input.with-icon {
          padding-left: 2.75rem;
        }

        .input-icon {
          position: absolute;
          left: 14px;
          color: var(--text-muted);
          pointer-events: none;
        }

        .mt-6 { margin-top: 1.5rem; }
        .mt-4 { margin-top: 1rem; }
        .mt-1 { margin-top: 0.25rem; }
      `}</style>
    </div>
  );
};

export default ProfileSettings;
