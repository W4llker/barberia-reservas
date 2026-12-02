import react from '@vitejs/plugin-react';
import { defineConfig } from 'vite';

// El servidor de Vite es el punto de entrada único: /auth/* -> auth_service, /api/* -> booking_service.
export default defineConfig({
  plugins: [react()],
  server: {
    port: 5173,
    proxy: {
      '/auth': { target: 'http://localhost:8001', changeOrigin: true },
      '/api': { target: 'http://localhost:8002', changeOrigin: true },
    },
  },
});
