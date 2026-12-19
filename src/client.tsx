import LanguageProvider from './LanguageProvider'
import React from 'react'
import ReactDOM from 'react-dom/client'
import App from './App'

const root = document.getElementById('root')!
const app = (
  <React.StrictMode>
    <LanguageProvider initialLanguage={document.documentElement.lang === 'en' ? 'en' : 'ar'}>
      <App />
    </LanguageProvider>
  </React.StrictMode>
)

if (root.hasChildNodes()) ReactDOM.hydrateRoot(root, app)
else ReactDOM.createRoot(root).render(app)
