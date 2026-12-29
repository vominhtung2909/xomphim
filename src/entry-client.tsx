/// <reference types="vite/client" />
import React from 'react';
import { hydrateRoot } from 'react-dom/client';
import { BrowserRouter } from 'react-router-dom';
import App from './App';
import type { InitialPageData } from './types/movie';
import './index.css';

declare global {
  interface Window {
    __INITIAL_DATA__?: InitialPageData;
  }
}

const rootEl = document.getElementById('root');
const initialData = window.__INITIAL_DATA__;
const initialUrl = `${window.location.pathname}${window.location.search}`;

if (rootEl && initialData) {
  hydrateRoot(
    rootEl,
    <React.StrictMode>
      <BrowserRouter>
        <App initialData={initialData} initialUrl={initialUrl} />
      </BrowserRouter>
    </React.StrictMode>
  );

  // In dev mode, remove the server-inlined stylesheet once Vite's HMR stylesheet is active
  if (import.meta.env.DEV) {
    requestAnimationFrame(() => {
      const devStyle = document.getElementById('ssr-dev-css');
      const viteStyle = document.querySelector('style[data-vite-dev-id*="index.css"]');
      if (devStyle && viteStyle) {
        devStyle.remove();
      }
    });
  }
}
