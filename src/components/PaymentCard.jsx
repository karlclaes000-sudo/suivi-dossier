import React, { useState } from 'react'
import './PaymentCard.css'

function PaymentCard({ fraisRestants, carteBancaire, montantCarte = 0, carteStatut = 'active' }) {
  const [showFullNumber, setShowFullNumber] = useState(false)
  const [paymentAmount, setPaymentAmount] = useState('')
  const [paymentMessage, setPaymentMessage] = useState('')
  const [loading, setLoading] = useState(false)

  const cardNumber = carteBancaire?.numero || '4532 1234 5678 9012'
  const cardHolder = carteBancaire?.titulaire || 'TITULAIRE CARTE'
  const expiryDate = carteBancaire?.expiration || '12/25'
  
  const maskedNumber = showFullNumber ? cardNumber : `**** **** **** ${cardNumber.slice(-4)}`
  const isEligibleForShipping = fraisRestants === 0
  const isCarteActive = carteStatut === 'active'
  const isCarteBloquee = carteStatut === 'bloquee'

  const getStatutText = () => {
    if (carteStatut === 'active') return 'Active'
    if (carteStatut === 'bloquee') return 'Bloquee'
    return 'Inactive'
  }

  const getStatutClass = () => {
    if (carteStatut === 'active') return 'status-active'
    if (carteStatut === 'bloquee') return 'status-bloquee'
    return 'status-inactive'
  }

  const handlePayment = async () => {
    if (!isCarteActive) {
      setPaymentMessage('Carte inactive ou bloquee. Veuillez solder l\'impayé.')
      setTimeout(() => setPaymentMessage(''), 3000)
      return
    }

    const amount = parseFloat(paymentAmount)
    if (isNaN(amount) || amount <= 0) {
      setPaymentMessage('Montant invalide')
      setTimeout(() => setPaymentMessage(''), 3000)
      return
    }
    if (amount > fraisRestants) {
      setPaymentMessage('Montant superieur au solde restant du dossier')
      setTimeout(() => setPaymentMessage(''), 3000)
      return
    }
    if (amount > montantCarte) {
      setPaymentMessage(`Fonds insuffisants sur la carte. Montant disponible: ${montantCarte.toLocaleString()} EUR`)
      setTimeout(() => setPaymentMessage(''), 3000)
      return
    }
    
    setLoading(true)
    // Simuler un paiement
    setTimeout(() => {
      setPaymentMessage(`Paiement de ${amount.toLocaleString()} EUR effectue avec succes`)
      setLoading(false)
      setPaymentAmount('')
      setTimeout(() => setPaymentMessage(''), 3000)
    }, 1500)
  }

  return (
    <div className="payment-section">
      <div className={`payment-card ${getStatutClass()}`} onClick={() => setShowFullNumber(!showFullNumber)}>
        <div className="card-header">
          <span className="card-brand">CARTE BANCAIRE</span>
          <span className={`card-status-badge ${getStatutClass()}`}>
            {getStatutText()}
          </span>
        </div>
        <div className="card-number">
          {maskedNumber}
        </div>
        <div className="card-details">
          <div className="card-holder">
            <span className="label">Titulaire</span>
            <span className="value">{cardHolder}</span>
          </div>
          <div className="card-expiry">
            <span className="label">Expiration</span>
            <span className="value">{expiryDate}</span>
          </div>
        </div>
        <div className="card-balance-display">
          <span className="balance-label">Solde disponible</span>
          <span className="balance-amount">{montantCarte.toLocaleString()} EUR</span>
        </div>
      </div>

      {!isCarteActive && (
        <div className="carte-blocked-notice">
          <div className="notice-icon">⚠</div>
          <div className="notice-text">
            {isCarteBloquee 
              ? 'Votre carte est bloquee. Veuillez contacter votre conseiller.' 
              : 'Votre carte est inactive. Veuillez solder l\'impayé.'}
          </div>
        </div>
      )}

      {/* {fraisRestants > 0 && isCarteActive && (
        <div className="payment-form">
          <h3>Effectuer un paiement</h3>
          <div className="payment-input-group">
            <label>Montant (EUR)</label>
            <input
              type="number"
              value={paymentAmount}
              onChange={(e) => setPaymentAmount(e.target.value)}
              placeholder="Saisir le montant"
              disabled={loading}
            />
          </div>
          <div className="payment-info">
            <span>Solde dossier: {fraisRestants.toLocaleString()} EUR</span>
            <span>Solde carte: {montantCarte.toLocaleString()} EUR</span>
          </div>
          <button onClick={handlePayment} className="payment-btn" disabled={loading}>
            {loading ? 'Traitement...' : `Payer maintenant`}
          </button>
          {paymentMessage && (
            <div className={`payment-message ${paymentMessage.includes('succes') ? 'success' : 'error'}`}>
              {paymentMessage}
            </div>
          )}
        </div>
      )} */}

      {/* {fraisRestants > 0 && !isCarteActive && (
        <div className="payment-disabled">
          <button className="payment-btn disabled" disabled>
            Paiement impossible
          </button>
          <p className="disabled-text">Carte {isCarteBloquee ? 'bloquee' : 'inactive'}</p>
        </div>
      )} */}

      {isEligibleForShipping && (
        <div className="shipping-notice">
          Tous les frais sont regles. Votre dossier est en cours d'expedition.
        </div>
      )}
    </div>
  )
}

export default PaymentCard