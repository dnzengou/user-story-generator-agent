import { createRoot } from 'react-dom/client'
import { createElement } from 'react'
import './index.css'
import App from './App.tsx'

createRoot(document.getElementById('root')!).render(createElement(App))
