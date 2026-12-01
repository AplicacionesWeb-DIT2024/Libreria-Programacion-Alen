import { VitePWA } from 'vite-plugin-pwa';
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
	plugins: [
		react(),
		VitePWA({
			strategies: 'injectManifest', 
			srcDir: 'src',
			filename: 'sw.js',
			injectRegister: false, 
			manifest: false, 
			injectManifest: {
				globPatterns: ['**/*.{js,css,html,png,webp,svg,woff2,webmanifest}'],
			},
			devOptions: { enabled: true, type: 'module' },
		}),
	],
});
