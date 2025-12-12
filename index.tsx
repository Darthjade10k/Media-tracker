import React from 'react';
import { createRoot } from 'react-dom/client';
import App from './App';

// This file is the module entry point as defined in guidelines.
// The actual rendering logic is often in App.tsx or here.

const rootElement = document.getElementById('root');
if (!rootElement) {
  throw new Error("Could not find root element to mount to");
}

const root = createRoot(rootElement);
root.render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
);