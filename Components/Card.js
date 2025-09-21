import React from "react";

const Card = ({ className, children }) => {
  return (
    <div
      className={`bg-white rounded-lg shadow-sm border border-slate-200 overflow-hidden ${className}`}
    >
      {children}
    </div>
  );
};

const CardHeader = ({ className, children }) => {
  return (
    <div className={`px-6 py-4 border-b border-slate-200 ${className}`}>
      {children}
    </div>
  );
};

const CardContent = ({ className, children }) => {
  return <div className={`px-6 py-4 ${className}`}>{children}</div>;
};

const CardFooter = ({ className, children }) => {
  return (
    <div className={`px-6 py-4 border-t border-slate-200 ${className}`}>
      {children}
    </div>
  );
};

export { Card, CardHeader, CardContent, CardFooter };
