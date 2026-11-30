import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';

export default defineConfig({
    base: '/smart-farm-lab/',

    plugins: [
        react(),
        tailwindcss()
    ],

    resolve: {
        alias: {
            '@': new URL('./src', import.meta.url).pathname
        }
    }
});