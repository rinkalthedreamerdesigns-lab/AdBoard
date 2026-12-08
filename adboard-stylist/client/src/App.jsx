import Landing from './pages/Landing'
import Studio from './pages/Studio'

// Two pages, no router needed: the marketing site and the Studio app.
export default function App() {
  const path = window.location.pathname.replace(/\/+$/, '')
  return path === '/studio' ? <Studio /> : <Landing />
}
