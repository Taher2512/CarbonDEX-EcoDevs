import React from "react";

const Alert = ({ children, className = "" }) => (
  <div
    className={`bg-white border border-blue-200 text-slate-800 p-4 mb-4 rounded-lg shadow-sm ${className}`}
    role="alert"
  >
    {children}
  </div>
);

const AlertDescription = ({ children }) => (
  <p className="text-sm text-slate-600">{children}</p>
);

export { Alert, AlertDescription };
