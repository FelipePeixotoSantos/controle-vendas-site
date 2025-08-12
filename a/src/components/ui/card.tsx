import React from 'react';
export const Card: React.FC<React.HTMLAttributes<HTMLDivElement>> = ({className='', ...props}) => (<div className={`bg-white rounded-2xl shadow-sm border border-gray-200 ${className}`} {...props} />);
export const CardHeader: React.FC<React.HTMLAttributes<HTMLDivElement>> = ({className='', ...props}) => (<div className={`p-4 border-b border-gray-100 ${className}`} {...props} />);
export const CardTitle: React.FC<React.HTMLAttributes<HTMLDivElement>> = ({className='', ...props}) => (<h3 className={`text-lg font-semibold ${className}`} {...props} />);
export const CardContent: React.FC<React.HTMLAttributes<HTMLDivElement>> = ({className='', ...props}) => (<div className={`p-4 ${className}`} {...props} />);