import React from 'react';
import { AlertTriangle, RefreshCw, WifiOff } from 'lucide-react';

/**
 * Detects common network-related error messages.
 */
function isNetworkError(message = '') {
  const msg = message.toLowerCase();
  return (
    msg.includes('network') ||
    msg.includes('failed to fetch') ||
    msg.includes('internet') ||
    msg.includes('connection') ||
    msg.includes('offline')
  );
}

export default function ErrorMessage({ message, onRetry }) {
  const isNetwork = isNetworkError(message);

  return (
    <div
      className="max-w-lg mx-auto my-12 p-8 bg-red-50 border border-red-200 rounded-2xl text-center shadow-sm animate-fadeIn"
      role="alert"
      aria-live="assertive"
    >
      {/* Icon */}
      <div
        className={`w-16 h-16 mx-auto mb-5 rounded-full flex items-center justify-center ${
          isNetwork ? 'bg-orange-100 text-orange-500' : 'bg-red-100 text-red-500'
        }`}
      >
        {isNetwork ? (
          <WifiOff className="w-8 h-8" aria-hidden="true" />
        ) : (
          <AlertTriangle className="w-8 h-8" aria-hidden="true" />
        )}
      </div>

      {/* Title */}
      <h3 className="text-xl font-bold text-slate-900 mb-2">
        {isNetwork ? 'No Internet Connection' : 'Something Went Wrong'}
      </h3>

      {/* Message */}
      <p className="text-sm text-slate-600 mb-7 leading-relaxed max-w-sm mx-auto">
        {message ||
          'An unexpected error occurred while fetching data. Please check your connection and try again.'}
      </p>

      {/* Retry button */}
      {onRetry && (
        <button
          onClick={onRetry}
          aria-label="Retry loading data"
          className="inline-flex items-center gap-2 px-6 py-2.5 bg-indigo-600 hover:bg-indigo-700 active:scale-95 text-white font-semibold text-sm rounded-xl transition-all shadow-md shadow-indigo-500/20 focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500"
        >
          <RefreshCw className="w-4 h-4" aria-hidden="true" />
          Try Again
        </button>
      )}

      {/* Network-specific tips */}
      {isNetwork && (
        <ul className="mt-6 text-xs text-slate-500 space-y-1 text-left bg-white rounded-xl p-4 border border-slate-200">
          <li className="flex items-center gap-2">
            <span className="text-slate-400" aria-hidden="true">•</span>
            Check your Wi-Fi or mobile data connection
          </li>
          <li className="flex items-center gap-2">
            <span className="text-slate-400" aria-hidden="true">•</span>
            Try disabling VPN or firewall temporarily
          </li>
          <li className="flex items-center gap-2">
            <span className="text-slate-400" aria-hidden="true">•</span>
            Reload the page and try again
          </li>
        </ul>
      )}
    </div>
  );
}
