import React from 'react';
import { renderToString } from 'react-dom/server';
import { StaticRouter } from 'react-router-dom';
import App from './App';
import type { InitialPageData } from './types/movie';

export function render(initialData: InitialPageData, url = '/'): string {
  return renderToString(
    <React.StrictMode>
      <StaticRouter location={url}>
        <App initialData={initialData} initialUrl={url} />
      </StaticRouter>
    </React.StrictMode>
  );
}
