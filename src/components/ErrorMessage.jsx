import React from 'react';
import { AlertTriangle, RefreshCw, WifiOff } from 'lucide-react';

export default function ErrorMessage({ message, onRetry }) {
  return (
    <div className="max-w-lg mx-auto my-12 p-8 bg-red-50/80 border border-red-200 rounded-2xl text-center shadow-xs">
      <div className="w-14 h-14 mx-auto mb-4 rounded-full bg-red-100 flex items-center justify-center text-red-600">
        <AlertTriangle className="w-8 h-8" />
      </div>
      
      <h3 className="text-xl font-bold text-slate-900 mb-2">
        Oops! Failed to load data
      </h3>
      
      <p className="text-sm text-slate-600 mb-6 leading-relaxed">
        {message || 'An unexpected error occurred while fetching posts from the server. Please check your internet connection and try again.'}
      </p>

      {onRetry && (
        <button
          onClick={onRetry}
          className="inline-flex items-center gap-2 px-5 py-2.5 bg-red-600 hover:bg-red-700 text-white font-medium text-sm rounded-xl transition-colors shadow-md shadow-red-600/20 active:scale-95"
        >
          <RefreshCw className="w-4 h-4" />
          <span>Try Again</span>
        </button>
      )}
    </div>
  );
}
