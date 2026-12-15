import { defineConfig, loadEnv } from 'vite'
import react from '@vitejs/plugin-react'
import { VitePWA } from 'vite-plugin-pwa'

// https://vitejs.dev/config/
export default defineConfig(({mode}) => {
    const env=loadEnv(mode, process.cwd(), 'VITE_')
    return {
    build: { rollupOptions: { input: ['index.html','relay/index.html'] } },
    define: {
        'import.meta.env.VITE_API_URL': JSON.stringify(mode === 'production' ? (env.VITE_MEDLINK_ORIGIN || 'https://med-link-api-production.up.railway.app') : (env.VITE_API_URL || 'http://localhost:5000'))
    },
    plugins: [
        react(),
        VitePWA({
            registerType: 'autoUpdate',
            workbox: {
                navigateFallback: 'relay/index.html',
                navigateFallbackAllowlist: [/^\/relay(?:\/|$|\?)/],
                globIgnores: ['assets/AdminDashboard-*.js'],
                globPatterns: ['relay/index.html','relay-*.png','assets/**/*.{js,css,woff2}'],
                cleanupOutdatedCaches: true
            },
            manifest: {
                name: 'MedHub+ Relay',
                start_url: '/relay/',
                display: 'standalone',
                background_color: '#eff6f7',
                icons: [192,512].map(n=>({src:'/relay-'+n+'.png',sizes:n+'x'+n,type:'image/png',purpose:'any'})),
                short_name: 'Relay',
                description: 'Bilingual accessibility passes for hospital visits',
                theme_color: '#10384a',
            }
        })
    ],
    }
})
