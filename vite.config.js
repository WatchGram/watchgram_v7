import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// Vite configuration for the Watchgram app. This config enables the
// React plugin and sets the server port. You can adjust the port
// value if port 5173 is already taken on your machine.
export default defineConfig({
  plugins: [react()],
  server: {
    port: 5173,
  },
});