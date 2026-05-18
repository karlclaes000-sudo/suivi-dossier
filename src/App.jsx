import React, { useState, useEffect } from 'react'
import Login from './components/Login'
import AdminLogin from './components/AdminLogin'
import AdminDashboard from './components/AdminDashboard'
import UserDashboard from './components/UserDashboard'
import { auth } from './firebase'
import { onAuthStateChanged, signOut } from 'firebase/auth'
import './App.css'

function App() {
  const [user, setUser] = useState(null)
  const [isAdmin, setIsAdmin] = useState(false)
  const [loading, setLoading] = useState(true)
  const [showAdminLogin, setShowAdminLogin] = useState(false)
  const [refreshKey, setRefreshKey] = useState(0)

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (firebaseUser) => {
      if (firebaseUser) {
        const isUserAdmin = localStorage.getItem('isAdmin') === 'true'
        setIsAdmin(isUserAdmin)
        setUser(firebaseUser)
      } else {
        setUser(null)
        setIsAdmin(false)
      }
      setLoading(false)
    })

    return () => unsubscribe()
  }, [refreshKey])

  const handleLogout = async () => {
    await signOut(auth)
    localStorage.removeItem('isAdmin')
    setUser(null)
    setIsAdmin(false)
    setShowAdminLogin(false)
  }

  const handleAdminLoginSuccess = () => {
    // Forcer le rechargement de l'état d'authentification
    setRefreshKey(prev => prev + 1)
  }

  if (loading) {
    return <div className="loading-screen">Chargement...</div>
  }

  if (isAdmin && user) {
    return <AdminDashboard onLogout={handleLogout} />
  }

  if (user && !isAdmin) {
    return <UserDashboard user={user} onLogout={handleLogout} />
  }

  if (showAdminLogin) {
    return <AdminLogin onBack={() => setShowAdminLogin(false)} onLoginSuccess={handleAdminLoginSuccess} />
  }

  return <Login onAdminClick={() => setShowAdminLogin(true)} />
}

export default App