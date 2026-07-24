import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { HomePage } from '@/renderer/pages/home';
import { TooltipProvider } from '@/renderer/shared/ui/tooltip';
import '@/renderer/shared/styles/globals.css';

const root = document.getElementById('root');
if (!root) {
  throw new Error('Root element not found');
}

createRoot(root).render(
  <StrictMode>
    <TooltipProvider>
      <HomePage />
    </TooltipProvider>
  </StrictMode>,
);
