import React from 'react';
type Props = React.ButtonHTMLAttributes<HTMLButtonElement> & { variant?: 'default'|'outline'|'destructive' };
export const Button: React.FC<Props> = ({variant='default', className='', ...props}) => {
  const base = 'inline-flex items-center justify-center rounded-2xl px-4 py-2 text-sm font-medium transition-colors focus:outline-none focus:ring-2 focus:ring-offset-2 disabled:opacity-50 disabled:pointer-events-none shadow-sm';
  const variants = { default: 'bg-black text-white hover:bg-gray-800 focus:ring-black', outline: 'border border-gray-300 hover:bg-gray-100 bg-white', destructive: 'bg-red-600 text-white hover:bg-red-700 focus:ring-red-600' };
  return <button className={`${base} ${variants[variant]} ${className}`} {...props} />;
};