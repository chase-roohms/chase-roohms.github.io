import { StrictMode } from 'react'
import { createRoot, hydrateRoot } from 'react-dom/client'
import { HelmetProvider } from 'react-helmet-async'
import '@fontsource-variable/geist'
import '@fontsource-variable/jetbrains-mono'
import './index.css'
import App from './App.tsx'
import { registerServiceWorker, checkInstallability } from './utils/pwa'
import { isDynamicImportError } from './utils/lazyWithRetry'

// Handle chunk loading errors (occurs after deployments when cached chunks are outdated)
let hasReloadedForChunkError = false;
const handleChunkError = () => {
  if (hasReloadedForChunkError) return;
  
  console.warn('[App] Chunk load error detected - reloading to fetch latest assets');
  hasReloadedForChunkError = true;
  sessionStorage.setItem('chunkErrorReload', 'true');
  
  // Clear service worker caches and reload
  const hasCaches = 'caches' in window;
  if (hasCaches) {
    caches.keys().then(keys => {
      Promise.all(keys.map(key => caches.delete(key))).then(() => {
        window.location.reload();
      });
    });
  } else {
    window.location.reload();
  }
};

window.addEventListener('error', (event) => {
  if (isDynamicImportError(event.message) || isDynamicImportError(event.error)) {
    event.preventDefault();
    handleChunkError();
  }
});

window.addEventListener('unhandledrejection', (event) => {
  if (isDynamicImportError(event.reason)) {
    event.preventDefault();
    handleChunkError();
  }
});

// Clear reload flag after successful load
if (sessionStorage.getItem('chunkErrorReload') === 'true') {
  console.log('Successfully reloaded after chunk error');
  sessionStorage.removeItem('chunkErrorReload');
}

declare global {
  interface Window {
    __PRERENDER__?: boolean
  }
}

const rootElement = document.getElementById('root')!
const pagePath = window.location.pathname.replace(/\/$/, '') || '/'
const params = new URLSearchParams(window.location.search)
const filtered = (pagePath === '/projects' || pagePath === '/blog') &&
  (params.has('topic') || params.has('search') || params.has('page') || params.has('personalPage'))

const app = (
  <StrictMode>
    <HelmetProvider>
      <App />
    </HelmetProvider>
  </StrictMode>
)

if (window.__PRERENDER__) {
  // A serialized client DOM loses React's text and Suspense boundaries.
  // Only the build browser needs the static renderer.
  import('react-dom/static').then(async ({ prerender }) => {
    // Emit one document, including long articles, instead of streamed fragments.
    const { prelude } = await prerender(app, { progressiveChunkSize: Infinity })
    rootElement.innerHTML = await new Response(prelude).text()
    rootElement.dataset.page = pagePath
    window.__PRERENDER__ = false
  })
} else if (rootElement.dataset.page === pagePath && !filtered) {
  hydrateRoot(rootElement, app)
} else {
  // Filter URLs and GitHub Pages redirects have no matching static snapshot.
  createRoot(rootElement).render(app)
}

// Register service worker for PWA support (production only)
if (import.meta.env.PROD && !window.__PRERENDER__) {
  registerServiceWorker()
  checkInstallability()
} else if (import.meta.env.DEV) {
  console.log('[PWA] Service worker disabled in development mode')
  
  // Unregister any existing service workers in development
  if ('serviceWorker' in navigator) {
    navigator.serviceWorker.getRegistrations().then(registrations => {
      registrations.forEach(registration => {
        registration.unregister()
        console.log('[PWA] Unregistered existing service worker')
      })
    })
    
    // Clear all caches
    caches.keys().then(keys => {
      keys.forEach(key => {
        caches.delete(key)
        console.log('[PWA] Cleared cache:', key)
      })
    })
  }
}
