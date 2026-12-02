import React, { useState } from 'react';
import API from '../services/api.js';
import { useToast } from '../context/ToastContext.jsx';
import { CreditCard, CheckCircle, AlertCircle, X, ShieldCheck } from 'lucide-react';
import Loader from './Loader.jsx';

const PaymentModal = ({ booking, onPaymentSuccess, onClose }) => {
  const { addToast } = useToast();
  const [loading, setLoading] = useState(false);
  const [paymentGateway, setPaymentGateway] = useState('mock');
  const [step, setStep] = useState('form');
  const [cardDetails, setCardDetails] = useState({
    number: '',
    name: '',
    expiry: '',
    cvv: ''
  });

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setCardDetails({
      ...cardDetails,
      [name]: value
    });
  };

  const handleCardNumberChange = (e) => {
    let value = e.target.value.replace(/\D/g, '');
    value = value.match(/.{1,4}/g)?.join(' ') || '';
    setCardDetails({
      ...cardDetails,
      number: value.substring(0, 19)
    });
  };

  const handleExpiryChange = (e) => {
    let value = e.target.value.replace(/\D/g, '');
    if (value.length > 2) {
      value = `${value.substring(0, 2)}/${value.substring(2, 4)}`;
    }
    setCardDetails({
      ...cardDetails,
      expiry: value.substring(0, 5)
    });
  };

  const handleCvvChange = (e) => {
    const value = e.target.value.replace(/\D/g, '');
    setCardDetails({
      ...cardDetails,
      cvv: value.substring(0, 3)
    });
  };

  const processPayment = async (e) => {
    e.preventDefault();

    if (paymentGateway === 'mock') {
      if (cardDetails.number.length < 19 || cardDetails.expiry.length < 5 || cardDetails.cvv.length < 3) {
        addToast('Please fill in complete credit card details', 'error');
        return;
      }
    }

    setStep('processing');
    setLoading(true);

    try {
      const orderRes = await API.post('/payments/create-order', {
        bookingId: booking._id,
        gateway: paymentGateway
      });

      if (!orderRes.data.success) {
        throw new Error('Order creation failed');
      }

      await new Promise((resolve) => setTimeout(resolve, 2000));

      const { transactionId } = orderRes.data;

      const verifyRes = await API.post('/payments/verify', {
        bookingId: booking._id,
        gateway: paymentGateway,
        transactionId: transactionId || `stripe_pi_${Math.random().toString(36).substring(7)}`,
        status: 'success'
      });

      if (verifyRes.data.success) {
        setStep('success');
        addToast('Payment processed successfully! E-Ticket sent.', 'success');

        setTimeout(() => {
          onPaymentSuccess(verifyRes.data.booking);
        }, 1500);
      } else {
        setStep('failed');
      }
    } catch (error) {
      console.error('Payment flow failure:', error);
      setStep('failed');
      addToast(error.response?.data?.message || 'Payment processing failed. Please try again.', 'error');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="modal-overlay flex-center">
      <div className="modal-content glass animate-fade-in">
        <button className="modal-close" onClick={onClose} disabled={step === 'processing'}>
          <X size={20} />
        </button>

        {step === 'form' && (
          <form onSubmit={processPayment}>
            <div className="modal-header">
              <CreditCard className="header-icon" size={24} />
              <h2>Secure Checkout</h2>
            </div>

            <div className="order-summary">
              <div className="summary-row">
                <span>Event Tickets:</span>
                <strong>{booking.ticketCount}</strong>
              </div>
              <div className="summary-row">
                <span>Total Amount:</span>
                <strong className="amount-highlight">${booking.totalAmount.toFixed(2)}</strong>
              </div>
            </div>

            <div className="gateway-selector">
              <button
                type="button"
                className={`gateway-btn ${paymentGateway === 'mock' ? 'active' : ''}`}
                onClick={() => setPaymentGateway('mock')}
              >
                <span>Demo Simulator</span>
              </button>
              <button
                type="button"
                className={`gateway-btn ${paymentGateway === 'stripe' ? 'active' : ''}`}
                onClick={() => setPaymentGateway('stripe')}
              >
                <span>Stripe Card</span>
              </button>
            </div>

            {paymentGateway === 'mock' && (
              <div className="card-form-grid">
                <div className="form-group w-full">
                  <label className="form-label">Card Number</label>
                  <input
                    type="text"
                    name="number"
                    className="form-input"
                    placeholder="4242 4242 4242 4242"
                    value={cardDetails.number}
                    onChange={handleCardNumberChange}
                    required
                  />
                </div>

                <div className="form-group w-full">
                  <label className="form-label">Cardholder Name</label>
                  <input
                    type="text"
                    name="name"
                    className="form-input"
                    placeholder="John Doe"
                    value={cardDetails.name}
                    onChange={handleInputChange}
                    required
                  />
                </div>

                <div className="grid-flex">
                  <div className="form-group">
                    <label className="form-label">Expiry Date</label>
                    <input
                      type="text"
                      name="expiry"
                      className="form-input"
                      placeholder="MM/YY"
                      value={cardDetails.expiry}
                      onChange={handleExpiryChange}
                      required
                    />
                  </div>

                  <div className="form-group">
                    <label className="form-label">CVV</label>
                    <input
                      type="password"
                      name="cvv"
                      className="form-input"
                      placeholder="•••"
                      value={cardDetails.cvv}
                      onChange={handleCvvChange}
                      required
                    />
                  </div>
                </div>
              </div>
            )}

            {paymentGateway === 'stripe' && (
              <div className="stripe-dummy-notice">
                <ShieldCheck size={28} className="success-icon" />
                <p><strong>Stripe API Connection Ready</strong></p>
                <p className="subtext">Click Pay to proceed with a simulated Stripe 3D secure pop-up verification flow.</p>
              </div>
            )}

            <button type="submit" className="btn btn-primary w-full mt-4">
              Pay ${booking.totalAmount.toFixed(2)}
            </button>

            <div className="encryption-disclaimer">
              <ShieldCheck size={14} />
              <span>256-bit SSL encrypted transaction</span>
            </div>
          </form>
        )}

        {step === 'processing' && (
          <div className="processing-state flex-center flex-direction-column">
            <Loader size="lg" />
            <h3 className="mt-4">Verifying Transaction...</h3>
            <p className="text-secondary text-center mt-2">Checking ticket availability and processing security tokens. Please do not close this window.</p>
          </div>
        )}

        {step === 'success' && (
          <div className="success-state flex-center flex-direction-column">
            <CheckCircle className="big-icon-success animate-fade-in" size={60} />
            <h2 className="mt-4 text-center">Payment Successful!</h2>
            <p className="text-secondary text-center mt-2">Your tickets have been reserved and QR codes emailed. Redirecting to your dashboard...</p>
          </div>
        )}

        {step === 'failed' && (
          <div className="failed-state flex-center flex-direction-column">
            <AlertCircle className="big-icon-failed" size={60} />
            <h2 className="mt-4 text-center">Payment Failed</h2>
            <p className="text-secondary text-center mt-2">Your card transaction was declined or event seats filled. Please verify and retry.</p>
            <button className="btn btn-primary mt-6 px-8" onClick={() => setStep('form')}>
              Try Again
            </button>
          </div>
        )}
      </div>

      <style>{`
        .modal-overlay {
          position: fixed;
          top: 0;
          left: 0;
          width: 100vw;
          height: 100vh;
          background-color: rgba(9, 13, 22, 0.7);
          backdrop-filter: blur(4px);
          z-index: 2000;
        }

        .modal-content {
          position: relative;
          width: 90%;
          max-width: 480px;
          border-radius: var(--radius-lg);
          padding: 2.25rem 2rem;
          border: 1px solid var(--glass-border);
          color: var(--text-primary);
        }

        .modal-close {
          position: absolute;
          top: 15px;
          right: 15px;
          color: var(--text-muted);
          transition: color 0.2s;
        }

        .modal-close:hover {
          color: var(--text-primary);
        }

        .modal-header {
          display: flex;
          align-items: center;
          gap: 0.75rem;
          margin-bottom: 1.5rem;
        }

        .header-icon {
          color: var(--primary);
        }

        .order-summary {
          background-color: var(--bg-tertiary);
          border: 1px solid var(--border-color);
          border-radius: var(--radius-md);
          padding: 1rem;
          margin-bottom: 1.5rem;
        }

        .summary-row {
          display: flex;
          justify-content: space-between;
          margin-bottom: 0.5rem;
          font-size: 0.9rem;
        }

        .summary-row:last-child {
          margin-bottom: 0;
          padding-top: 0.5rem;
          border-top: 1px dashed var(--border-color);
        }

        .amount-highlight {
          color: var(--primary);
          font-size: 1.15rem;
        }

        .gateway-selector {
          display: grid;
          grid-template-columns: 1fr 1fr;
          gap: 0.5rem;
          margin-bottom: 1.5rem;
        }

        .gateway-btn {
          padding: 0.6rem;
          border-radius: var(--radius-sm);
          font-size: 0.85rem;
          font-weight: 700;
          border: 1px solid var(--border-color);
          background-color: var(--bg-primary);
          color: var(--text-secondary);
          transition: all 0.2s;
        }

        .gateway-btn.active {
          background-color: var(--primary-glow);
          color: var(--primary);
          border-color: var(--primary);
        }

        .grid-flex {
          display: flex;
          gap: 1rem;
        }

        .grid-flex > .form-group {
          flex: 1;
        }

        .stripe-dummy-notice {
          padding: 1.5rem;
          border-radius: var(--radius-md);
          border: 1.5px dashed var(--border-color);
          background-color: var(--bg-tertiary);
          text-align: center;
          margin-bottom: 1.5rem;
        }

        .success-icon {
          color: var(--success);
          margin-bottom: 0.5rem;
          margin-left: auto;
          margin-right: auto;
        }

        .subtext {
          font-size: 0.8rem;
          color: var(--text-secondary);
          margin-top: 0.25rem;
        }

        .encryption-disclaimer {
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 0.35rem;
          font-size: 0.75rem;
          color: var(--text-muted);
          margin-top: 1rem;
        }

        .processing-state, .success-state, .failed-state {
          padding: 2rem 0;
          text-align: center;
        }

        .flex-direction-column {
          flex-direction: column;
        }

        .big-icon-success {
          color: var(--success);
        }

        .big-icon-failed {
          color: var(--danger);
        }

        .mt-4 { margin-top: 1rem; }
        .mt-6 { margin-top: 1.5rem; }
        .mt-2 { margin-top: 0.5rem; }
      `}</style>
    </div>
  );
};

export default PaymentModal;
