/**
 * Entry point: loads the styles and mounts the prototype into <div id="root">.
 */
import './styles/base.css';
import './styles/app.css';
import * as React from 'react';
import { createRoot } from 'react-dom/client';
import { App } from './app/App.jsx';

export function Root() {
  return <App />;
}
createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <Root />
  </React.StrictMode>,
);
