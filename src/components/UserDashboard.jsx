import React, { useState, useEffect } from 'react'
import { getDossierByUserId } from '../utils/firebaseService'
import ProgressBar from './ProgressBar'
import PaymentCard from './PaymentCard'
import LoadingSpinner from './LoadingSpinner'
import './UserDashboard.css'

function UserDashboard({ user, onLogout }) {
  const [dossier, setDossier] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    loadDossier()
  }, [user])

  const loadDossier = async () => {
    try {
      const userDossier = await getDossierByUserId(user.uid)
      setDossier(userDossier)
    } catch (error) {
      console.error('Erreur chargement dossier:', error)
    } finally {
      setLoading(false)
    }
  }

  const getEtapeIndex = () => {
    if (!dossier) return 0
    return dossier.historiqueEtapes?.findIndex(etape => etape === dossier.etapeActuelle) || 0
  }

  if (loading) {
    return (
      <div className="loading-container">
        <LoadingSpinner size="large" />
        <p>Chargement de votre dossier...</p>
      </div>
    )
  }

  if (!dossier) {
    return (
      <div className="error-container">
        <h2>Aucun dossier trouve</h2>
        <p>Veuillez contacter l'administrateur</p>
        <button onClick={onLogout} className="logout-btn">Déconnexion</button>
      </div>
    )
  }

  return (
    <div className="user-dashboard">
      <header className="dashboard-header">
        <div>
          <h1>Suivi de Dossier</h1>
          <p className="dossier-info">Dossier: {dossier.numeroDossier || dossier.id} - {dossier.nomComplet}</p>
        </div>
        <button onClick={onLogout} className="logout-btn">Déconnexion</button>
      </header>

      <div className="dashboard-content">
        <div className="main-section">
          <div className="progress-section">
            <h2>Evolution du dossier</h2>
            <ProgressBar progression={dossier.progression || 0} />
            <div className="progression-text">
              <span>{dossier.progression}% valide</span>
              <span className="etape-actuelle">{dossier.etapeActuelle}</span>
            </div>
          </div>

          <div className="financial-section">
            <h2>Situation financière</h2>
            <div className="financial-grid">
              <div className="financial-card">
                <span className="financial-label">Montant total</span>
                <span className="financial-value">{dossier.fraisTotal?.toLocaleString(2)} EUR</span>
              </div>
              <div className="financial-card">
                <span className="financial-label">Frais payés</span>
                <span className="financial-value positive">{dossier.fraisPayes?.toLocaleString(2)} EUR</span>
              </div>
              <div className="financial-card">
                <span className="financial-label">Frais restants</span>
                <span className="financial-value negative">{dossier.fraisRestants?.toLocaleString(2)} EUR</span>
              </div>
            </div>
          </div>

          {/* <div className="card-balance-section">
            <h2>Carte bancaire</h2>
            <div className="card-balance-card">
              <div className="balance-info">
                <span className="balance-label">Montant disponible sur la carte</span>
                <span className="balance-value">{dossier.montantCarte?.toLocaleString() || 0} EUR</span>
              </div>
              <div className="card-info-mini">
                <div className="mini-card-number">
                  Carte: {dossier.carteBancaire?.numero || 'XXXX XXXX XXXX XXXX'}
                </div>
                <div className="mini-card-expiry">
                  Exp: {dossier.carteBancaire?.expiration || 'MM/AA'}
                </div>
              </div>
            </div>
          </div> */}

<PaymentCard 
  fraisRestants={dossier.fraisRestants}
  carteBancaire={dossier.carteBancaire}
  montantCarte={dossier.montantCarte}
  carteStatut={dossier.carteStatut || 'active'}  // Ajoutez cette ligne
/>
        </div>

        <div className="steps-section">
          <h2>Procédures</h2>
          <div className="steps-timeline">
            {dossier.historiqueEtapes?.map((etape, index) => (
              <div 
                key={index} 
                className={`step-item ${index <= getEtapeIndex() ? 'completed' : 'pending'}`}
              >
                <div className="step-marker">
                  {index <= getEtapeIndex() ? '✓' : index + 1}
                </div>
                <div className="step-content">
                  <span className="step-name">{etape}</span>
                  {index === getEtapeIndex() && (
                    <span className="step-current">En cours</span>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}

export default UserDashboard
