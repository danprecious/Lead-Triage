import React from 'react';

interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'secondary' | 'outline';
  size?: 'sm' | 'md';
}

export function Button({ variant = 'primary', size = 'md', className = '', children, ...props }: ButtonProps) {
  const base = "inline-flex items-center justify-center font-medium transition-colors focus:outline-none focus:ring-1 focus:ring-zinc-400 disabled:opacity-50 disabled:pointer-events-none rounded-sm";
  const variants = {
    primary: "bg-zinc-100 text-zinc-900 hover:bg-zinc-200 border border-transparent",
    secondary: "bg-zinc-800 text-zinc-100 hover:bg-zinc-700 border border-transparent",
    outline: "bg-transparent text-zinc-300 border border-zinc-700 hover:bg-zinc-800",
  };
  const sizes = {
    sm: "h-7 px-3 text-xs",
    md: "h-9 px-4 text-sm",
  };

  return (
    <button className={`${base} ${variants[variant]} ${sizes[size]} ${className}`} {...props}>
      {children}
    </button>
  );
}