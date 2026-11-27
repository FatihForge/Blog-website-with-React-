import React from 'react';
import { Check, X } from 'lucide-react';
import { checkPasswordRules } from '../utils/validators';

export default function PasswordStrength({ password }) {
  const rules = checkPasswordRules(password);

  const items = [
    { key: 'minLength', label: '8–128 characters', ok: rules.minLength },
    { key: 'hasUpper', label: 'At least 1 uppercase letter (A-Z)', ok: rules.hasUpper },
    { key: 'hasLower', label: 'At least 1 lowercase letter (a-z)', ok: rules.hasLower },
    { key: 'hasNumber', label: 'At least 1 number (0-9)', ok: rules.hasNumber },
  ];

  return (
    <ul className="mt-2 grid grid-cols-1 sm:grid-cols-2 gap-1.5 text-xs">
      {items.map((item) => (
        <li
          key={item.key}
          className={`flex items-center gap-1.5 font-medium ${
            item.ok ? 'text-emerald-700' : 'text-slate-500'
          }`}
        >
          {item.ok ? (
            <Check className="w-3.5 h-3.5 text-emerald-600 shrink-0" aria-hidden="true" />
          ) : (
            <X className="w-3.5 h-3.5 text-slate-400 shrink-0" aria-hidden="true" />
          )}
          <span>{item.label}</span>
        </li>
      ))}
    </ul>
  );
}
