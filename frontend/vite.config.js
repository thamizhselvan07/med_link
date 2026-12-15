import { defineConfig, loadEnv } from 'vite'
import react from '@vitejs/plugin-react'
import { VitePWA } from 'vite-plugin-pwa'

// https://vitejs.dev/config/
export default defineConfig(({mode}) => {
    const env=loadEnv(mode, process.cwd(), 'VITE_')
    return {
    define: {
        'import.meta.env.VITE_API_URL': JSON.stringify(mode === 'production' ? (env.VITE_MEDLINK_ORIGIN || 'https://med-link-api-production.up.railway.app') : (env.VITE_API_URL || 'http://localhost:5000'))
    },
    plugins: [
        react(),
        VitePWA({
            registerType: 'autoUpdate',
            includeAssets: ['favicon.ico', 'apple-touch-icon.png', 'mask-icon.svg'],
            manifest: {
                name: 'MED+ Hospital workflow demo',
                short_name: 'MED+',
                description: 'Synthetic patient intake, queues and appointments',
                theme_color: '#3b82f6',
                icons: [
                    {
                        src: 'pwa-192x192.png',
                        sizes: '192x192',
                        type: 'image/png'
                    },
                    {
                        src: 'pwa-512x512.png',
                        sizes: '512x512',
                        type: 'image/png'
                    }
                ]
            }
        })
    ],
    }
})
