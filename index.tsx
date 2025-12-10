import React from 'react';
import { createRoot } from 'react-dom/client';
import App from './App';
import './index.css'; // Optional if we had one, but strict guidelines say no css files. Tailwind is loaded in index.html.

// This file is the module entry point as defined in guidelines.
// The actual rendering logic is often in App.tsx or here.
// I placed the mounting logic inside App.tsx for simplicity, but standard is here.
// Re-implementing strictly here to be safe with standard patterns.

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
