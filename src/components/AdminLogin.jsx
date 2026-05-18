import React, { useState } from 'react'
import { signInWithEmailAndPassword } from 'firebase/auth'
import { auth } from '../firebase'
import LoadingSpinner from './LoadingSpinner'
import './AdminLogin.css'

function AdminLogin({ onBack, onLoginSuccess }) {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  const handleSubmit = async (e) => {
    e.preventDefault()
    setLoading(true)
    setError('')
    
    try {
      const userCredential = await signInWithEmailAndPassword(auth, email, password)
      // Verifier si l'email est celui de l'admin
      if (email === 'admin@admin.com') {
        localStorage.setItem('isAdmin', 'true')
        // Appeler le callback de succès avant de recharger
        if (onLoginSuccess) {
          onLoginSuccess()
        }
      } else {
        setError('Acces administrateur non autorise')
        await auth.signOut()
        return
      }
    } catch (err) {
      if (err.code === 'auth/user-not-found') {
        setError('Aucun compte admin trouve')
      } else if (err.code === 'auth/wrong-password') {
        setError('Mot de passe incorrect')
      } else if (err.code === 'auth/invalid-email') {
        setError('Email invalide')
      } else {
        setError('Erreur de connexion: ' + err.message)
      }
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="admin-login-container">
      <div className="admin-login-card">
        <h1>Acces Administrateur</h1>
        <form onSubmit={handleSubmit}>
          <div className="input-group">
            <label>Email Administrateur</label>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="admin@admin.com"
              required
            />
          </div>
          <div className="input-group">
            <label>Mot de passe</label>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
              required
            />
          </div>
          {error && <div className="error-message">{error}</div>}
          <button type="submit" className="login-btn" disabled={loading}>
            {loading ? <LoadingSpinner size="small" /> : 'Accéder'}
          </button>
        </form>
        <button onClick={onBack} className="back-btn">
          Retour utilisateur
        </button>
        {/* <div className="demo-info">
          <p>Admin de demonstration:</p>
          <p>Email: admin@admin.com / Mot de passe: admin123</p>
        </div> */}
      </div>
    </div>
  )
}

export default AdminLogin