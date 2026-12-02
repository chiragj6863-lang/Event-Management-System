import React from 'react';

const Loader = ({ size = 'md', fullScreen = false }) => {
  const spinnerSize = size === 'sm' ? '24px' : size === 'lg' ? '64px' : '40px';
  const borderWidth = size === 'sm' ? '3px' : size === 'lg' ? '6px' : '4px';

  const spinner = (
    <div className="spinner-wrapper">
      <div className="spinner"></div>
      <style>{`
        .spinner-wrapper {
          display: flex;
          align-items: center;
          justify-content: center;
          padding: 1rem;
        }
        .spinner {
          width: ${spinnerSize};
          height: ${spinnerSize};
          border: ${borderWidth} solid var(--border-color);
          border-top: ${borderWidth} solid var(--primary);
          border-radius: 50%;
          animation: spin 0.8s infinite linear;
        }
        @keyframes spin {
          0% { transform: rotate(0deg); }
          100% { transform: rotate(360deg); }
        }
      `}</style>
    </div>
  );

  if (fullScreen) {
    return (
      <div className="loader-overlay flex-center">
        {spinner}
        <style>{`
          .loader-overlay {
            position: fixed;
            top: 0;
            left: 0;
            width: 100vw;
            height: 100vh;
            background-color: var(--bg-primary);
            z-index: 99999;
          }
        `}</style>
      </div>
    );
  }

  return spinner;
};

export default Loader;
