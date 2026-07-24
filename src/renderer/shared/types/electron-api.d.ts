import type { DottApi } from '../../../preload';

declare global {
  interface Window {
    api: DottApi;
  }
}

export {};
