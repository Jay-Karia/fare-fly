import React from 'react';
import ReactDOM from 'react-dom/client';
import { ScannerApp } from '@/components/ScannerApp';
import '@/components/styles.css';

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <ScannerApp />
  </React.StrictMode>,
);
