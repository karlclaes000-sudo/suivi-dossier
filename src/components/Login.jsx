import React, { useState } from 'react'
import { signInWithEmailAndPassword } from 'firebase/auth'
import { auth } from '../firebase'
import LoadingSpinner from './LoadingSpinner'
import './Login.css'

function Login({ onAdminClick }) {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  const handleSubmit = async (e) => {
    e.preventDefault()
    setLoading(true)
    setError('')
    
    try {
      await signInWithEmailAndPassword(auth, email, password)
      localStorage.setItem('isAdmin', 'false')
    } catch (err) {
      setError('Email ou mot de passe incorrect')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="login-container">
      <div className="login-card">
        <h1>Espace Client</h1>
        <p className="login-subtitle">Suivi de dossier - Gestion de patrimoine</p>
        
        <form onSubmit={handleSubmit}>
          <div className="input-group">
            <label>Identifiant</label>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="votre@email.com"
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
            {loading ? <LoadingSpinner size="small" /> : 'Acceder à mon espace'}
          </button>
        </form>

        <div className="separator">
          <span>Accès professionnel</span>
        </div>

        <button onClick={onAdminClick} className="admin-link-btn">
          Administration
        </button>

        <div className="security-badge">
          <span>🔒 Connexion sécurisée</span>
          <span>•</span>
          <span>Données confidentielles</span>
          <span>•</span>
          <span>SSL 256 bits</span>
        </div>
      </div>
    </div>
  )
}

export default Login