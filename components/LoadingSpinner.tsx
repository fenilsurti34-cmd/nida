import React from 'react';

const UnfurlingLeafSpinner: React.FC = () => {
  return (
    <div className="flex justify-center items-center p-4 space-x-3">
      <svg className="w-8 h-8" viewBox="0 0 40 40">
        <path 
            d="M20 2 C10 10, 10 20, 20 40 C30 20, 30 10, 20 2 Z" 
            className="fill-none stroke-accent-teal/50" 
            strokeWidth="2"
        />
        <path 
            d="M20 2 C10 10, 10 20, 20 40 C30 20, 30 10, 20 2 Z" 
            className="fill-none stroke-accent-teal animate-[unfurl-path_1.5s_cubic-bezier(0.6,0,0.4,1)_infinite]" 
            strokeWidth="2.5"
            strokeDasharray="100"
            strokeDashoffset="100"
            style={{
                animationName: 'unfurl-path',
            }}
        />
        <style>{`
          @keyframes unfurl-path {
            0% { stroke-dashoffset: 100; }
            50% { stroke-dashoffset: 0; }
            100% { stroke-dashoffset: -100; }
          }
        `}</style>
      </svg>
      <span className="text-text-charcoal-light font-semibold">Processing...</span>
    </div>
  );
};


const LoadingSpinner: React.FC = () => {
  return <UnfurlingLeafSpinner />;
};

export default LoadingSpinner;