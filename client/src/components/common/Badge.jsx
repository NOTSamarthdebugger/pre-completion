import React from 'react';

const Badge = ({ children, variant = 'default', size = 'sm', className = '' }) => {
  const baseStyles = 'inline-flex items-center font-semibold rounded-full uppercase tracking-wider';

  const variants = {
    default: 'bg-slate-100 text-slate-700',
    primary: 'bg-emerald-100 text-emerald-800',
    success: 'bg-emerald-50 text-emerald-700 border border-emerald-200',
    warning: 'bg-amber-50 text-amber-700 border border-amber-200',
    danger: 'bg-rose-50 text-rose-700 border border-rose-200',
    ai: 'bg-violet-50 text-violet-700 border border-violet-200',
    high: 'bg-rose-100 text-rose-800 font-bold',
    medium: 'bg-amber-100 text-amber-800 font-bold',
    low: 'bg-slate-100 text-slate-700 font-bold',
  };

  const sizes = {
    xs: 'px-2 py-0.5 text-[10px]',
    sm: 'px-2.5 py-0.5 text-xs',
    md: 'px-3 py-1 text-xs',
  };

  return (
    <span className={`${baseStyles} ${variants[variant] || variants.default} ${sizes[size]} ${className}`}>
      {children}
    </span>
  );
};

export default Badge;
