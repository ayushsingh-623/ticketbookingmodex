import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { BrowserRouter } from 'react-router-dom';
import './index.css';
import App from './App.tsx';
import { ErrorBoundary } from './components/ErrorBoundary';

console.log('main.tsx loading...');

const rootElement = document.getElementById('root');
if (!rootElement) {
  console.error('Root element not found!');
  document.body.innerHTML = '<div style="padding:2rem;color:red;background:yellow;"><h1>ERROR: Root element not found</h1></div>';
  throw new Error('Root element not found');
}

console.log('Root element found, rendering...');

try {
  createRoot(rootElement).render(
    <StrictMode>
      <ErrorBoundary>
        <BrowserRouter>
          <App />
        </BrowserRouter>
      </ErrorBoundary>
    </StrictMode>,
  );
  console.log('React app rendered successfully');
} catch (error) {
  console.error('Failed to render React app:', error);
  rootElement.innerHTML = `
    <div style="padding:2rem;color:red;background:#fee;">
      <h1>Render Error</h1>
      <pre>${String(error)}</pre>
      ${error instanceof Error ? `<pre>${error.stack}</pre>` : ''}
    </div>
  `;
}
