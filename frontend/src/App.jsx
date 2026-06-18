// src/App.jsx
import Navbar from './components/Navbar'
import Dashboard from './pages/Dashboard'
import { useState, useEffect } from 'react'
import { healthCheck } from './api/networkApi'

export default function App() {
  const [isConnected, setIsConnected] = useState(false)

  useEffect(() => {
    healthCheck()
      .then(() => setIsConnected(true))
      .catch(() => setIsConnected(false))
  }, [])

  return (
    <div className="min-h-screen bg-dark">
      <Navbar isConnected={isConnected} />
      <Dashboard />
    </div>
  )
}
