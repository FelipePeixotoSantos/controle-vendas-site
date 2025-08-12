import React from 'react';
export const Modal: React.FC<{open:boolean; onClose:()=>void; title:string; children:React.ReactNode}> = ({open,onClose,title,children}) => {
  if(!open) return null;
  return (
    <div className='fixed inset-0 z-50 flex items-center justify-center bg-black/40'>
      <div className='w-full max-w-2xl rounded-2xl bg-white shadow-lg border border-gray-200'>
        <div className='flex items-center justify-between p-4 border-b'>
          <h3 className='text-lg font-semibold'>{title}</h3>
          <button onClick={onClose} className='text-gray-500 hover:text-black'>✕</button>
        </div>
        <div className='p-4'>{children}</div>
      </div>
    </div>
  );
};