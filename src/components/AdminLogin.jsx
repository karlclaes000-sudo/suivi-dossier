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
      if (email === 'admin@admin.com') {
        localStorage.setItem('isAdmin', 'true')
        if (onLoginSuccess) {
          onLoginSuccess()
        }
      } else {
        setError('Accès administrateur non autorisé')
        await auth.signOut()
        return
      }
    } catch (err) {
      if (err.code === 'auth/user-not-found') {
        setError('Aucun compte administrateur trouvé')
      } else if (err.code === 'auth/wrong-password') {
        setError('Mot de passe incorrect')
      } else if (err.code === 'auth/invalid-email') {
        setError('Email invalide')
      } else {
        setError('Erreur de connexion')
      }
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="admin-login-container">
      <div className="admin-login-card">
        <h1>Portail Administrateur</h1>
        <p className="admin-subtitle">Gestion des dossiers clients</p>
        
        <form onSubmit={handleSubmit}>
          <div className="input-group">
            <label>Identifiant administrateur</label>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="admin@cabinet.com"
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
            {loading ? <LoadingSpinner size="small" /> : 'Accéder au portail'}
          </button>
        </form>

        <button onClick={onBack} className="back-btn">
          ← Retour à l'espace client
        </button>

        <div className="security-notice">
          <p>Accès réservé au personnel autorisé</p>
          <p>Conformité RGPD - Données confidentielles</p>
        </div>
      </div>
    </div>
  )
}

export default AdminLogin