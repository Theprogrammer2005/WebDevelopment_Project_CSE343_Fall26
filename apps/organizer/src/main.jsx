import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { BrowserRouter } from 'react-router-dom';
import AuthProvider from '@app/shared/components/AuthProvider';
import App from './App';
import './index.css';

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <BrowserRouter basename="/organizer">
      <AuthProvider role="organizer">
        <App />
      </AuthProvider>
    </BrowserRouter>
  </StrictMode>,
);
