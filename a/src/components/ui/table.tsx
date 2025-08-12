import React from 'react';
export const Table: React.FC<React.TableHTMLAttributes<HTMLTableElement>> = ({className='', ...props}) => (<table className={`w-full text-sm ${className}`} {...props} />);
export const TableHeader: React.FC<React.HTMLAttributes<HTMLTableSectionElement>> = (props) => (<thead {...props} />);
export const TableBody: React.FC<React.HTMLAttributes<HTMLTableSectionElement>> = (props) => (<tbody {...props} />);
export const TableRow: React.FC<React.HTMLAttributes<HTMLTableRowElement>> = ({className='', ...props}) => (<tr className={`border-b last:border-0 hover:bg-gray-50 ${className}`} {...props} />);
export const TableHead: React.FC<React.ThHTMLAttributes<HTMLTableCellElement>> = ({className='', ...props}) => (<th className={`py-2 px-2 text-left text-gray-600 ${className}`} {...props} />);
export const TableCell: React.FC<React.TdHTMLAttributes<HTMLTableCellElement>> = ({className='', ...props}) => (<td className={`py-2 px-2 ${className}`} {...props} />);