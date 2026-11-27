import React from 'react';
import { AlertTriangle, RefreshCw, WifiOff, ShieldAlert, Clock } from 'lucide-react';

function isNetworkError(message = '') {
  const msg = message.toLowerCase();
  return (
    msg.includes('network') ||
    msg.includes('failed to fetch') ||
    msg.includes('unable to reach') ||
    msg.includes('internet') ||
    msg.includes('connection') ||
    msg.includes('offline')
  );
}

export default function ErrorMessage({ message, status, onRetry }) {
  const isNetwork = status === 0 || isNetworkError(message);
  const isRateLimit = status === 429;
  const isForbidden = status === 403;

  let Icon = AlertTriangle;
  let iconWrap = 'bg-red-100 text-red-500';
  let title = 'Something Went Wrong';

  if (isNetwork) {
    Icon = WifiOff;
    iconWrap = 'bg-orange-100 text-orange-500';
    title = 'Connection Problem';
  } else if (isRateLimit) {
    Icon = Clock;
    iconWrap = 'bg-amber-100 text-amber-600';
    title = 'Too Many Requests';
  } else if (isForbidden) {
    Icon = ShieldAlert;
    iconWrap = 'bg-rose-100 text-rose-600';
    title = 'Access Restricted';
  } else if (status === 404) {
    title = 'Not Found';
  }

  return (
    <div
      className="max-w-lg mx-auto my-12 p-8 bg-red-50/70 border border-red-200 rounded-2xl text-center shadow-sm animate-fadeIn"
      role="alert"
      aria-live="assertive"
    >
      <div className={`w-16 h-16 mx-auto mb-5 rounded-full flex items-center justify-center ${iconWrap}`}>
        <Icon className="w-8 h-8" aria-hidden="true" />
      </div>

      <h3 className="text-xl font-bold text-slate-900 mb-2">{title}</h3>

      <p className="text-sm text-slate-600 mb-7 leading-relaxed max-w-sm mx-auto">
        {message ||
          'An unexpected error occurred while loading data. Please check your connection and try again.'}
      </p>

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

      {isNetwork && (
        <ul className="mt-6 text-xs text-slate-600 space-y-1 text-left bg-white rounded-xl p-4 border border-slate-200">
          <li>• Ensure the backend server is running at http://localhost:5001</li>
          <li>• Verify your internet or local network connection</li>
          <li>• Try refreshing the page</li>
        </ul>
      )}
    </div>
  );
}
