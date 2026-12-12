import React from 'react';
import ReactDOM from 'react-dom/client';
import App from './App';
import VehicleBatchStudio from './VehicleBatchStudio';
import './styles.css';

const params = new URLSearchParams(window.location.search);
const Root = params.get('studio') === 'vehicle-batch' ? VehicleBatchStudio : App;

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <Root />
  </React.StrictMode>,
);
