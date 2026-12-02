import React, { useState, useEffect } from 'react';
import { useLocation, useNavigate, useSearchParams } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';
import { useToast } from '../context/ToastContext.jsx';
import { Lock, Mail, Phone, User as UserIcon, Camera } from 'lucide-react';
import Loader from '../components/Loader.jsx';

const LoginRegister = () => {
  const { login, register, forgotPassword, resetPassword, user } = useAuth();
  const { addToast } = useToast();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const location = useLocation();

  const [mode, setMode] = useState('login');
  const [loading, setLoading] = useState(false);

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');
  const [role, setRole] = useState('attendee');
  const [profileImage, setProfileImage] = useState('');
  const [resetToken, setResetToken] = useState('');

  useEffect(() => {
    if (user) {
      navigate('/dashboard');
    }

    const isRegister = searchParams.get('register') === 'true';
    const token = searchParams.get('token');

    if (location.pathname === '/reset-password' || token) {
      setMode('reset');
      setResetToken(token || '');
    } else if (isRegister) {
      setMode('register');
    } else {
      setMode('login');
    }
  }, [searchParams, location.pathname, user]);

  const handleImageUpload = (e) => {
    const file = e.target.files[0];
    if (file) {
      if (file.size > 2 * 1024 * 1024) {
        addToast('Image size must be less than 2MB', 'error');
        return;
      }
      const reader = new FileReader();
      reader.onloadend = () => {
        setProfileImage(reader.result);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);

    try {
      if (mode === 'login') {
        const res = await login(email, password);
        if (res.success) {
          addToast('Welcome back! Logged in successfully.', 'success');
          navigate('/dashboard');
        } else {
          addToast(res.message, 'error');
        }
      } else if (mode === 'register') {
        const res = await register({
          name,
          email,
          phone,
          password,
          role,
          profileImage
        });
        if (res.success) {
          addToast('Account created successfully! Welcome to EventFlow.', 'success');
          navigate('/dashboard');
        } else {
          addToast(res.message, 'error');
        }
      } else if (mode === 'forgot') {
        const res = await forgotPassword(email);
        if (res.success) {
          addToast('Check your email for the password reset link.', 'success');
          setMode('login');
        } else {
          addToast(res.message, 'error');
        }
      } else if (mode === 'reset') {
        const res = await resetPassword(resetToken, password);
        if (res.success) {
          addToast('Password reset successfully. You can now login.', 'success');
          setMode('login');
          navigate('/login');
        } else {
          addToast(res.message, 'error');
        }
      }
    } catch (err) {
      console.error(err);
      addToast('An unexpected error occurred.', 'error');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-page flex-center animate-fade-in">
      <div className="auth-card glass">
        <div className="auth-title-container">
          <h2 className="brand-accent">
            {mode === 'login' && 'Sign In'}
            {mode === 'register' && 'Create Account'}
            {mode === 'forgot' && 'Reset Password Request'}
            {mode === 'reset' && 'Create New Password'}
          </h2>
          <p className="subtitle text-secondary">
            {mode === 'login' && 'Welcome back to EventFlow. Enter details to login.'}
            {mode === 'register' && 'Join EventFlow and start exploring or creating events.'}
            {mode === 'forgot' && 'Provide your registered email to receive a reset link.'}
            {mode === 'reset' && 'Provide a strong password below to finish resetting.'}
          </p>
        </div>

        {loading ? (
          <div style={{ padding: '3rem 0' }}>
            <Loader size="lg" />
            <p className="text-center text-secondary mt-4">Processing, please wait...</p>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="auth-form">
            {mode === 'register' && (
              <div className="avatar-upload-group flex-center flex-direction-column">
                <div className="avatar-preview-container">
                  {profileImage ? (
                    <img src={profileImage} alt="Profile preview" className="avatar-preview" />
                  ) : (
                    <div className="avatar-placeholder flex-center">
                      <UserIcon size={32} className="text-muted" />
                    </div>
                  )}
                  <label htmlFor="avatar-file" className="avatar-edit-label flex-center">
                    <Camera size={16} />
                  </label>
                  <input
                    type="file"
                    id="avatar-file"
                    accept="image/*"
                    onChange={handleImageUpload}
                    style={{ display: 'none' }}
                  />
                </div>
                <span className="avatar-hint text-secondary">Upload profile photo (optional)</span>
              </div>
            )}

            {mode === 'register' && (
              <div className="form-group">
                <label className="form-label">Name</label>
                <div className="form-input-wrapper">
                  <UserIcon size={18} className="input-icon" />
                  <input
                    type="text"
                    className="form-input with-icon"
                    placeholder="John Doe"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    required
                  />
                </div>
              </div>
            )}

            {(mode === 'login' || mode === 'register' || mode === 'forgot') && (
              <div className="form-group">
                <label className="form-label">Email Address</label>
                <div className="form-input-wrapper">
                  <Mail size={18} className="input-icon" />
                  <input
                    type="email"
                    className="form-input with-icon"
                    placeholder="john@example.com"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    required
                  />
                </div>
              </div>
            )}

            {mode === 'register' && (
              <div className="form-group">
                <label className="form-label">Phone Number</label>
                <div className="form-input-wrapper">
                  <Phone size={18} className="input-icon" />
                  <input
                    type="tel"
                    className="form-input with-icon"
                    placeholder="+1 555-0199"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    required
                  />
                </div>
              </div>
            )}

            {(mode === 'login' || mode === 'register' || mode === 'reset') && (
              <div className="form-group">
                <label className="form-label">Password</label>
                <div className="form-input-wrapper">
                  <Lock size={18} className="input-icon" />
                  <input
                    type="password"
                    className="form-input with-icon"
                    placeholder="••••••••"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    minLength={6}
                    required
                  />
                </div>
              </div>
            )}

            {mode === 'register' && (
              <div className="form-group">
                <label className="form-label">Account Role</label>
                <select className="form-input" value={role} onChange={(e) => setRole(e.target.value)}>
                  <option value="attendee">Attendee (Browse & Book)</option>
                  <option value="organizer">Event Organizer (Create & Manage)</option>
                </select>
              </div>
            )}

            {mode === 'login' && (
              <div className="forgot-password-link">
                <button type="button" onClick={() => setMode('forgot')} className="link-btn">
                  Forgot Password?
                </button>
              </div>
            )}

            <button type="submit" className="btn btn-primary w-full mt-4">
              {mode === 'login' && 'Sign In'}
              {mode === 'register' && 'Sign Up'}
              {mode === 'forgot' && 'Send Reset Link'}
              {mode === 'reset' && 'Reset Password'}
            </button>

            <div className="auth-switch-text text-center mt-6">
              {mode === 'login' && (
                <p>
                  Don't have an account?{' '}
                  <button type="button" onClick={() => setMode('register')} className="link-btn font-bold">
                    Sign Up
                  </button>
                </p>
              )}
              {mode === 'register' && (
                <p>
                  Already have an account?{' '}
                  <button type="button" onClick={() => setMode('login')} className="link-btn font-bold">
                    Sign In
                  </button>
                </p>
              )}
              {mode === 'forgot' && (
                <p>
                  Remember password?{' '}
                  <button type="button" onClick={() => setMode('login')} className="link-btn font-bold">
                    Sign In
                  </button>
                </p>
              )}
              {mode === 'reset' && (
                <p>
                  Back to{' '}
                  <button type="button" onClick={() => setMode('login')} className="link-btn font-bold">
                    Sign In
                  </button>
                </p>
              )}
            </div>
          </form>
        )}
      </div>

      <style>{`
        .auth-page {
          min-height: calc(100vh - 70px);
          padding: 3rem 1.5rem;
          background: radial-gradient(circle at 90% 10%, rgba(99, 102, 241, 0.05) 0%, rgba(6, 182, 212, 0.02) 80%);
        }

        .auth-card {
          width: 100%;
          max-width: 460px;
          border-radius: var(--radius-lg);
          padding: 2.5rem;
          box-shadow: var(--shadow-xl);
          border: 1px solid var(--glass-border);
        }

        .auth-title-container {
          margin-bottom: 2rem;
          text-align: center;
        }

        .auth-title-container h2 {
          font-size: 2rem;
          font-weight: 800;
          letter-spacing: -0.03em;
        }

        .subtitle {
          font-size: 0.9rem;
          margin-top: 0.5rem;
          line-height: 1.4;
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

        .avatar-upload-group {
          margin-bottom: 1.5rem;
          gap: 0.5rem;
        }

        .avatar-preview-container {
          position: relative;
          width: 80px;
          height: 80px;
          border-radius: 50%;
          border: 2px solid var(--primary);
          padding: 2px;
          background-color: var(--bg-secondary);
        }

        .avatar-preview {
          width: 100%;
          height: 100%;
          border-radius: 50%;
          object-fit: cover;
        }

        .avatar-placeholder {
          width: 100%;
          height: 100%;
          border-radius: 50%;
          background-color: var(--bg-tertiary);
        }

        .avatar-edit-label {
          position: absolute;
          bottom: 0;
          right: 0;
          width: 26px;
          height: 26px;
          border-radius: 50%;
          background-color: var(--primary);
          color: white;
          border: 2px solid var(--bg-secondary);
          cursor: pointer;
          transition: background-color 0.2s;
        }

        .avatar-edit-label:hover {
          background-color: var(--primary-hover);
        }

        .avatar-hint {
          font-size: 0.75rem;
        }

        .forgot-password-link {
          text-align: right;
          margin-top: -0.5rem;
          margin-bottom: 1rem;
        }

        .link-btn {
          color: var(--primary);
          font-size: 0.875rem;
          font-weight: 600;
          background: transparent;
          border: none;
          cursor: pointer;
          transition: color 0.2s;
        }

        .link-btn:hover {
          color: var(--primary-hover);
          text-decoration: underline;
        }

        .font-bold {
          font-weight: 700;
        }

        .auth-switch-text {
          font-size: 0.9rem;
          color: var(--text-secondary);
        }

        .flex-direction-column {
          flex-direction: column;
        }
      `}</style>
    </div>
  );
};

export default LoginRegister;
