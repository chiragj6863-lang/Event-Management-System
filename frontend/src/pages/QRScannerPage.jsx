import React, { useState, useEffect, useRef } from 'react';
import { Html5QrcodeScanner } from 'html5-qrcode';
import API from '../services/api.js';
import { useToast } from '../context/ToastContext.jsx';
import { QrCode, ClipboardList, CheckCircle, AlertCircle, Scan, Keyboard } from 'lucide-react';
import Loader from '../components/Loader.jsx';

const QRScannerPage = () => {
  const { addToast } = useToast();
  const [activeMode, setActiveMode] = useState('scan');
  const [ticketId, setTicketId] = useState('');
  const [loading, setLoading] = useState(false);

  const [verificationResult, setVerificationResult] = useState(null);
  const scannerRef = useRef(null);

  useEffect(() => {
    if (activeMode !== 'scan') {
      if (scannerRef.current) {
        scannerRef.current.clear().catch(err => console.error("Error clearing scanner on tab switch", err));
        scannerRef.current = null;
      }
      return;
    }

    const timer = setTimeout(() => {
      try {
        const scanner = new Html5QrcodeScanner('reader', {
          qrbox: {
            width: 240,
            height: 240
          },
          fps: 10,
          aspectRatio: 1.0
        }, false);

        scannerRef.current = scanner;

        scanner.render(
          async (decodedText) => {
            try {
              await scanner.clear();
              scannerRef.current = null;
            } catch (err) {
              console.error('Failed to clear scanner on success', err);
            }

            handleCheckIn(decodedText);
          },
          () => {}
        );
      } catch (err) {
        console.error('Error starting html5-qrcode scanner:', err);
      }
    }, 100);

    return () => {
      clearTimeout(timer);
      if (scannerRef.current) {
        scannerRef.current.clear().catch(err => console.error('Cleanup scanner error:', err));
        scannerRef.current = null;
      }
    };
  }, [activeMode, verificationResult]);

  const handleCheckIn = async (idToCheck) => {
    const cleanId = idToCheck.trim();
    if (!cleanId) {
      addToast('Please enter a valid ticket code', 'error');
      return;
    }

    setLoading(true);
    setVerificationResult(null);

    try {
      const res = await API.post(`/bookings/${cleanId}/checkin`);

      if (res.data.success) {
        setVerificationResult({
          success: true,
          message: res.data.message,
          details: res.data.checkInDetails
        });
        addToast('Attendee checked in successfully!', 'success');
      }
    } catch (error) {
      console.error('Check-in error response:', error);
      setVerificationResult({
        success: false,
        message: error.response?.data?.message || 'Check-in failed. Invalid ticket.',
        details: {
          ticketId: cleanId,
          checkInTime: new Date(),
          status: 'Invalid / Rejected'
        }
      });
      addToast(error.response?.data?.message || 'Check-in rejected', 'error');
    } finally {
      setLoading(false);
    }
  };

  const handleManualSubmit = (e) => {
    e.preventDefault();
    handleCheckIn(ticketId);
  };

  const resetScanner = () => {
    setVerificationResult(null);
    setTicketId('');
  };

  return (
    <div className="scanner-container animate-fade-in">
      <div className="scanner-card glass">
        <div className="scanner-header text-center">
          <QrCode className="scanner-icon" size={32} />
          <h2>Attendee Check-In Panel</h2>
          <p className="text-secondary mt-1">Scan visitor QR ticket codes or use manual ID lookup to verify entries in real time.</p>
        </div>

        <div className="scanner-tabs">
          <button
            className={`tab-btn ${activeMode === 'scan' ? 'active' : ''}`}
            onClick={() => {
              setActiveMode('scan');
              setVerificationResult(null);
            }}
          >
            <Scan size={16} />
            <span>Webcam Scanner</span>
          </button>

          <button
            className={`tab-btn ${activeMode === 'manual' ? 'active' : ''}`}
            onClick={() => {
              setActiveMode('manual');
              setVerificationResult(null);
            }}
          >
            <Keyboard size={16} />
            <span>Manual Lookup</span>
          </button>
        </div>

        {loading && (
          <div className="scanner-loading-overlay">
            <Loader size="lg" />
            <h4 className="mt-4">Verifying Credentials...</h4>
          </div>
        )}

        {verificationResult && (
          <div className="result-display animate-fade-in">
            <div className={`result-card ${verificationResult.success ? 'result-success' : 'result-failure'}`}>
              <div className="result-icon-wrapper">
                {verificationResult.success ? <CheckCircle size={36} /> : <AlertCircle size={36} />}
              </div>

              <div className="result-text-details">
                <h3>{verificationResult.success ? 'Access Granted' : 'Access Denied'}</h3>
                <p className="result-msg">{verificationResult.message}</p>

                <div className="result-table">
                  <div className="row">
                    <span>Ticket ID:</span>
                    <strong>{verificationResult.details.ticketId}</strong>
                  </div>
                  <div className="row">
                    <span>Attendee:</span>
                    <strong>{verificationResult.details.attendeeName || 'Unknown'}</strong>
                  </div>
                  <div className="row">
                    <span>Verified:</span>
                    <strong>{new Date(verificationResult.details.checkInTime).toLocaleString()}</strong>
                  </div>
                  <div className="row">
                    <span>Status:</span>
                    <strong className="badge-text">{verificationResult.details.status}</strong>
                  </div>
                </div>
              </div>
            </div>

            <button className="btn btn-primary w-full mt-6" onClick={resetScanner}>
              Next Check-In
            </button>
          </div>
        )}

        {!verificationResult && !loading && activeMode === 'scan' && (
          <div className="scanner-camera-viewport">
            <div id="reader" style={{ width: '100%', maxWidth: '380px', margin: '0 auto' }}></div>
            <p className="scanner-hint text-secondary text-center mt-4">Place the ticket QR code inside the viewfinder window above.</p>
          </div>
        )}

        {!verificationResult && !loading && activeMode === 'manual' && (
          <form onSubmit={handleManualSubmit} className="manual-input-form mt-4">
            <div className="form-group">
              <label className="form-label">Enter Ticket / Booking ID</label>
              <input
                type="text"
                placeholder="65f4c45... (24 character MongoDB ObjectId)"
                className="form-input"
                value={ticketId}
                onChange={(e) => setTicketId(e.target.value)}
                required
              />
            </div>

            <button type="submit" className="btn btn-primary w-full mt-4 flex-center gap-2">
              <ClipboardList size={18} />
              <span>Verify Ticket ID</span>
            </button>
          </form>
        )}
      </div>

      <style>{`
        .scanner-container {
          display: flex;
          align-items: center;
          justify-content: center;
          padding: 2rem 1.5rem;
          min-height: calc(100vh - 70px);
        }

        .scanner-card {
          width: 100%;
          max-width: 480px;
          border-radius: var(--radius-lg);
          padding: 2.25rem 2rem;
          border: 1px solid var(--border-color);
          box-shadow: var(--shadow-xl);
          background-color: var(--bg-secondary);
        }

        .scanner-icon {
          color: var(--primary);
          margin-bottom: 0.5rem;
          margin-left: auto;
          margin-right: auto;
        }

        .scanner-tabs {
          display: flex;
          border-bottom: 1.5px solid var(--border-color);
          margin: 1.5rem 0 1.75rem 0;
          gap: 1.5rem;
        }

        .tab-btn {
          flex: 1;
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 0.5rem;
          padding: 0.75rem 0;
          font-weight: 700;
          font-size: 0.9rem;
          color: var(--text-secondary);
          border-bottom: 3px solid transparent;
          transition: all 0.2s;
        }

        .tab-btn:hover {
          color: var(--primary);
        }

        .tab-btn.active {
          color: var(--primary);
          border-bottom-color: var(--primary);
        }

        .scanner-camera-viewport {
          padding: 0.5rem 0;
        }

        #reader {
          border: none !important;
          border-radius: var(--radius-md) !important;
          overflow: hidden;
          box-shadow: var(--shadow-md);
        }

        #reader video {
          border-radius: var(--radius-md) !important;
          object-fit: cover;
        }

        #reader button {
          background-color: var(--primary) !important;
          border: none !important;
          border-radius: var(--radius-sm) !important;
          padding: 0.5rem 1rem !important;
          font-size: 0.85rem !important;
          font-weight: 700 !important;
          color: white !important;
          cursor: pointer !important;
          margin: 10px 0 !important;
          transition: background-color 0.2s !important;
        }

        #reader button:hover {
          background-color: var(--primary-hover) !important;
        }

        .scanner-hint {
          font-size: 0.8rem;
        }

        .scanner-loading-overlay {
          padding: 3rem 0;
          text-align: center;
        }

        .result-display {
          margin-top: 1rem;
        }

        .result-card {
          display: flex;
          gap: 1.25rem;
          padding: 1.5rem;
          border-radius: var(--radius-md);
          border-width: 1px;
          border-style: solid;
        }

        .result-success {
          background-color: rgba(16, 185, 129, 0.08);
          border-color: rgba(16, 185, 129, 0.3);
          color: var(--success);
        }

        .result-failure {
          background-color: rgba(239, 68, 68, 0.08);
          border-color: rgba(239, 68, 68, 0.3);
          color: var(--danger);
        }

        .result-icon-wrapper {
          flex-shrink: 0;
          margin-top: 2px;
        }

        .result-text-details h3 {
          font-size: 1.35rem;
          font-weight: 800;
          margin-bottom: 0.25rem;
        }

        .result-msg {
          font-size: 0.95rem;
          color: var(--text-primary);
          line-height: 1.4;
          margin-bottom: 1.25rem;
        }

        .result-table {
          display: flex;
          flex-direction: column;
          gap: 0.6rem;
          border-top: 1px solid var(--border-color);
          padding-top: 1rem;
          color: var(--text-primary);
        }

        .result-table .row {
          display: flex;
          justify-content: space-between;
          font-size: 0.85rem;
        }

        .result-table span {
          color: var(--text-secondary);
        }

        .result-table strong {
          word-break: break-all;
          max-width: 220px;
          text-align: right;
        }

        .badge-text {
          text-transform: uppercase;
          font-size: 0.75rem;
          letter-spacing: 0.05em;
        }
      `}</style>
    </div>
  );
};

export default QRScannerPage;
