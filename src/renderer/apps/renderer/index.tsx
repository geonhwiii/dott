import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { HomePage } from '@/renderer/pages/home';
import { I18nProvider } from '@/renderer/shared/i18n';
import { TooltipProvider } from '@/renderer/shared/ui/tooltip';
import { Toaster } from '@/renderer/shared/ui/toast';
import '@/renderer/shared/styles/globals.css';

const root = document.getElementById('root');
if (!root) {
  throw new Error('Root element not found');
}

createRoot(root).render(
  <StrictMode>
    <I18nProvider>
      <TooltipProvider>
        <Toaster />
        <HomePage />
      </TooltipProvider>
    </I18nProvider>
  </StrictMode>,
);
