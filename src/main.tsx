import React from 'react';
import ReactDOM from 'react-dom/client';
import AuthenticatedRoot from './AuthenticatedRoot';
import './styles.css';

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <AuthenticatedRoot />
  </React.StrictMode>,
);
