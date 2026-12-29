import LanguageProvider from './LanguageProvider'
import { StorefrontProvider } from './contexts/StorefrontProvider'
import React from 'react'
import ReactDOM from 'react-dom/client'
import App from './App'

const root = document.getElementById('root')!
const initialLanguage = document.documentElement.lang === 'en' ? 'en' : 'ar'
const app = (
  <React.StrictMode>
    <LanguageProvider initialLanguage={initialLanguage}>
      <StorefrontProvider language={initialLanguage}>
        <App />
      </StorefrontProvider>
    </LanguageProvider>
  </React.StrictMode>
)

if (root.hasChildNodes()) ReactDOM.hydrateRoot(root, app)
else ReactDOM.createRoot(root).render(app)
