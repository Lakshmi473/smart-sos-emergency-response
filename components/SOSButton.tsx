import React from 'react';

interface SOSButtonProps {
  onClick: () => void;
  isLoading: boolean;
}

const SOSButton: React.FC<SOSButtonProps> = ({ onClick, isLoading }) => {
  return (
    <div className="flex flex-col items-center justify-center text-center">
      <button
        onClick={onClick}
        disabled={isLoading}
        className="relative flex items-center justify-center w-48 h-48 sm:w-64 sm:h-64 rounded-full bg-red-600 hover:bg-red-700 active:bg-red-800 transition-all duration-300 ease-in-out shadow-2xl focus:outline-none focus:ring-4 focus:ring-red-400 focus:ring-opacity-50 disabled:bg-gray-500 disabled:cursor-not-allowed"
      >
        <span className="absolute h-full w-full rounded-full bg-red-500 animate-ping opacity-75"></span>
        <span className="relative text-white text-5xl sm:text-6xl font-bold z-10">SOS</span>
      </button>
      <p className="mt-8 text-gray-300 text-lg max-w-sm">
        In case of an emergency, press the button. We will detect your location and alert the nearest responders.
      </p>
    </div>
  );
};

export default SOSButton;
