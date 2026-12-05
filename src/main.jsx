import { createRoot } from 'react-dom/client'

// The Dashboard lives at /admin. It is loaded as a separate chunk so guests never download it.
const isAdmin = /^\/admin\/?$/.test(window.location.pathname)
const load = isAdmin ? () => import('./admin/Admin.jsx') : () => import('./App.jsx')
load().then(({ default: Root }) => createRoot(document.getElementById('root')).render(<Root />))
