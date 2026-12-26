import React from 'react';

const Spinner = ({ size = 'md', fullPage = false }) => {
  const sizes = {
    sm: 'w-4 h-4',
    md: 'w-8 h-8',
    lg: 'w-12 h-12'
  };

  const spinnerContent = (
    <div className={`${sizes[size]} border-4 border-indigo-200 border-t-indigo-600 rounded-full animate-spin`}></div>
  );

  if (fullPage) {
    return (
      <div className="fixed inset-0 bg-white/80 z-50 flex items-center justify-center backdrop-blur-sm">
        {spinnerContent}
      </div>
    );
  }

  return (
    <div className="flex items-center justify-center p-4 w-full">
      {spinnerContent}
    </div>
  );
};

export default Spinner;
