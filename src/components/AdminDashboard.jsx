import React, { useState, useEffect } from 'react'
import { 
  getAllDossiers, 
  createDossier, 
  updateDossier, 
  deleteDossier,
  getDefaultEtapes 
} from '../utils/firebaseService'
import ProgressBar from './ProgressBar'
import LoadingSpinner from './LoadingSpinner'
import './AdminDashboard.css'

function AdminDashboard({ onLogout }) {
  const [dossiers, setDossiers] = useState([])
  const [loading, setLoading] = useState(true)
  const [showForm, setShowForm] = useState(false)
  const [selectedDossier, setSelectedDossier] = useState(null)
  const [message, setMessage] = useState('')
  const [etapesBase, setEtapesBase] = useState(getDefaultEtapes())

  useEffect(() => {
    loadDossiers()
  }, [])

  const loadDossiers = async () => {
    setLoading(true)
    try {
      const data = await getAllDossiers()
      setDossiers(data)
    } catch (error) {
      console.error('Erreur chargement:', error)
    } finally {
      setLoading(false)
    }
  }

  const handleSaveDossier = async (dossierData) => {
    try {
      if (selectedDossier) {
        await updateDossier(selectedDossier.id, dossierData)
        setMessage('Dossier modifie avec succes')
      } else {
        await createDossier(dossierData)
        setMessage('Dossier cree avec succes')
      }
      await loadDossiers()
      setShowForm(false)
      setSelectedDossier(null)
      setTimeout(() => setMessage(''), 3000)
    } catch (error) {
      console.error('Erreur sauvegarde:', error)
      setMessage('Erreur lors de la sauvegarde')
    }
  }

  const handleDeleteDossier = async (id, nom) => {
    if (window.confirm(`Supprimer le dossier de ${nom} definitivement ?`)) {
      try {
        await deleteDossier(id)
        await loadDossiers()
        setMessage('Dossier supprime avec succes')
        setTimeout(() => setMessage(''), 3000)
      } catch (error) {
        console.error('Erreur suppression:', error)
      }
    }
  }

  const handleEditDossier = (dossier) => {
    setSelectedDossier(dossier)
    setShowForm(true)
  }

  if (loading) {
    return (
      <div className="loading-container">
        <LoadingSpinner size="large" />
        <p>Chargement des dossiers...</p>
      </div>
    )
  }

  return (
    <div className="admin-dashboard">
      <header className="admin-header">
        <h1>Administration - Gestion des Dossiers</h1>
        <button onClick={onLogout} className="logout-btn">Déconnexion</button>
      </header>

      <div className="admin-content">
        {message && <div className="success-message">{message}</div>}

        <div className="admin-stats">
          <div className="stat-card">
            <span className="stat-value">{dossiers.length}</span>
            <span className="stat-label">Dossiers actifs</span>
          </div>
          <div className="stat-card">
            <span className="stat-value">
              {dossiers.reduce((sum, d) => sum + (d.fraisTotal || 0), 0).toLocaleString()} EUR
            </span>
            <span className="stat-label">Total encaisse</span>
          </div>
          <div className="stat-card">
            <span className="stat-value">
              {dossiers.filter(d => d.progression === 100).length}
            </span>
            <span className="stat-label">Dossiers complets</span>
          </div>
        </div>

        <div className="admin-actions-bar">
          <button onClick={() => {
            setSelectedDossier(null)
            setShowForm(true)
          }} className="btn-primary">
            + Nouveau dossier
          </button>
          <button onClick={loadDossiers} className="btn-secondary">
            Rafraichir
          </button>
        </div>

        <div className="dossiers-table-container">
          <table className="dossiers-table">
            <thead>
              <tr>
                <th>ID</th>
                <th>Nom complet</th>
                <th>Email</th>
                <th>Progression</th>
                <th>Frais total</th>
                <th>Frais restants</th>
                <th>Etape</th>
                <th>Statut Carte</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {dossiers.map((dossier) => (
                <tr key={dossier.id}>
                  <td>{dossier.numeroDossier || dossier.id.slice(0, 8)}</td>
                  <td>{dossier.nomComplet}</td>
                  <td>{dossier.email}</td>
                  <td>
                    <div className="mini-progress">
                      <div className="mini-progress-bar" style={{width: `${dossier.progression || 0}%`}}></div>
                      <span>{dossier.progression || 0}%</span>
                    </div>
                  </td>
                  <td>{dossier.fraisTotal?.toLocaleString()} EUR</td>
                  <td className={dossier.fraisRestants === 0 ? 'text-success' : 'text-danger'}>
                    {dossier.fraisRestants?.toLocaleString()} EUR
                  </td>
                  <td>{dossier.etapeActuelle}</td>
                  <td>
                    <span className={`carte-status-badge ${dossier.carteStatut === 'active' ? 'status-active' : dossier.carteStatut === 'bloquee' ? 'status-bloquee' : 'status-inactive'}`}>
                      {dossier.carteStatut === 'active' ? 'Active' : dossier.carteStatut === 'bloquee' ? 'Bloquee' : 'Inactive'}
                    </span>
                  </td>
                  <td>
                    <button onClick={() => handleEditDossier(dossier)} className="edit-btn">
                      Modifier
                    </button>
                    <button onClick={() => handleDeleteDossier(dossier.id, dossier.nomComplet)} className="delete-btn">
                      Supprimer
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {showForm && (
        <DossierFormModal
          dossier={selectedDossier}
          onSave={handleSaveDossier}
          onCancel={() => {
            setShowForm(false)
            setSelectedDossier(null)
          }}
          etapesBase={etapesBase}
        />
      )}
    </div>
  )
}

function DossierFormModal({ dossier, onSave, onCancel, etapesBase }) {
  const [formData, setFormData] = useState({
    numeroDossier: dossier?.numeroDossier || '',
    nomComplet: dossier?.nomComplet || '',
    email: dossier?.email || '',
    userId: dossier?.userId || '',
    progression: dossier?.progression || 0,
    fraisPayes: dossier?.fraisPayes || 0,
    fraisTotal: dossier?.fraisTotal || 40000,
    fraisRestants: (dossier?.fraisTotal || 40000) - (dossier?.fraisPayes || 0),
    etapeActuelle: dossier?.etapeActuelle || etapesBase[0],
    montantCarte: dossier?.montantCarte || 50000,
    carteStatut: dossier?.carteStatut || 'active',
    carteBancaire: dossier?.carteBancaire || {
      numero: 'XXXX XXXX XXXX XXXX',
      titulaire: '',
      expiration: 'MM/AA'
    },
    historiqueEtapes: dossier?.historiqueEtapes || [...etapesBase]
  })

  const handleChange = (e) => {
    const { name, value } = e.target
    if (name === 'fraisPayes' || name === 'fraisTotal') {
      const newPayes = name === 'fraisPayes' ? parseFloat(value) : formData.fraisPayes
      const newTotal = name === 'fraisTotal' ? parseFloat(value) : formData.fraisTotal
      const restants = newTotal - newPayes
      setFormData({
        ...formData,
        [name]: parseFloat(value),
        fraisRestants: restants,
        progression: Math.round((newPayes / newTotal) * 100) || 0
      })
    } else if (name === 'montantCarte') {
      setFormData({ ...formData, [name]: parseFloat(value) || 0 })
    } else {
      setFormData({ ...formData, [name]: value })
    }
  }

  const handleCarteChange = (field, value) => {
    setFormData({
      ...formData,
      carteBancaire: { ...formData.carteBancaire, [field]: value }
    })
  }

  const handleEtapesChange = (index, value) => {
    const newEtapes = [...formData.historiqueEtapes]
    newEtapes[index] = value
    setFormData({ ...formData, historiqueEtapes: newEtapes })
  }

  const addEtape = () => {
    setFormData({
      ...formData,
      historiqueEtapes: [...formData.historiqueEtapes, 'Nouvelle etape']
    })
  }

  const removeEtape = (index) => {
    const newEtapes = formData.historiqueEtapes.filter((_, i) => i !== index)
    setFormData({ ...formData, historiqueEtapes: newEtapes })
  }

  const handleSubmit = (e) => {
    e.preventDefault()
    onSave(formData)
  }

  return (
    <div className="modal-overlay">
      <div className="modal-content">
        <h2>{dossier ? 'Modifier le dossier' : 'Nouveau dossier'}</h2>
        <form onSubmit={handleSubmit}>
          <div className="form-sections">
            <div className="form-section">
              <h3>Informations personnelles</h3>
              <div className="form-row">
                <div className="form-group">
                  <label>Numero de dossier</label>
                  <input
                    type="text"
                    name="numeroDossier"
                    value={formData.numeroDossier}
                    onChange={handleChange}
                    placeholder="Auto-genere"
                  />
                </div>
                <div className="form-group">
                  <label>Nom complet</label>
                  <input
                    type="text"
                    name="nomComplet"
                    value={formData.nomComplet}
                    onChange={handleChange}
                    required
                  />
                </div>
              </div>
              <div className="form-row">
                <div className="form-group">
                  <label>Email</label>
                  <input
                    type="email"
                    name="email"
                    value={formData.email}
                    onChange={handleChange}
                    required
                  />
                </div>
                <div className="form-group">
                  <label>User ID (Firebase)</label>
                  <input
                    type="text"
                    name="userId"
                    value={formData.userId}
                    onChange={handleChange}
                    placeholder="ID utilisateur Firebase"
                  />
                </div>
              </div>
            </div>

            <div className="form-section">
              <h3>Informations financieres</h3>
              <div className="form-row">
                <div className="form-group">
                  <label>Frais total (EUR)</label>
                  <input
                    type="number"
                    name="fraisTotal"
                    value={formData.fraisTotal}
                    onChange={handleChange}
                    required
                  />
                </div>
                <div className="form-group">
                  <label>Frais payes (EUR)</label>
                  <input
                    type="number"
                    name="fraisPayes"
                    value={formData.fraisPayes}
                    onChange={handleChange}
                    required
                  />
                </div>
                <div className="form-group">
                  <label>Frais restants (EUR)</label>
                  <input
                    type="number"
                    value={formData.fraisRestants}
                    disabled
                    className="readonly"
                  />
                </div>
              </div>
              <div className="progress-preview">
                <label>Progression: {formData.progression}%</label>
                <ProgressBar progression={formData.progression} animated={false} />
              </div>
            </div>

            <div className="form-section">
              <h3>Carte bancaire</h3>
              <div className="form-row">
                <div className="form-group">
                  <label>Montant disponible (EUR)</label>
                  <input
                    type="number"
                    name="montantCarte"
                    value={formData.montantCarte}
                    onChange={handleChange}
                    required
                  />
                </div>
                <div className="form-group">
                  <label>Statut de la carte</label>
                  <select
                    name="carteStatut"
                    value={formData.carteStatut}
                    onChange={handleChange}
                  >
                    <option value="active">Active</option>
                    <option value="inactive">Inactive</option>
                    <option value="bloquee">Bloquee</option>
                  </select>
                </div>
              </div>
              <div className="form-row">
                <div className="form-group">
                  <label>Numero de carte</label>
                  <input
                    type="text"
                    value={formData.carteBancaire.numero}
                    onChange={(e) => handleCarteChange('numero', e.target.value)}
                    placeholder="XXXX XXXX XXXX XXXX"
                  />
                </div>
                <div className="form-group">
                  <label>Titulaire</label>
                  <input
                    type="text"
                    value={formData.carteBancaire.titulaire}
                    onChange={(e) => handleCarteChange('titulaire', e.target.value)}
                  />
                </div>
                <div className="form-group">
                  <label>Expiration</label>
                  <input
                    type="text"
                    value={formData.carteBancaire.expiration}
                    onChange={(e) => handleCarteChange('expiration', e.target.value)}
                    placeholder="MM/AA"
                  />
                </div>
              </div>
            </div>

            <div className="form-section">
              <h3>Etapes de procedure</h3>
              <div className="form-group">
                <label>Etape actuelle</label>
                <select
                  value={formData.etapeActuelle}
                  onChange={(e) => setFormData({...formData, etapeActuelle: e.target.value})}
                >
                  {formData.historiqueEtapes.map((etape, index) => (
                    <option key={index} value={etape}>{etape}</option>
                  ))}
                </select>
              </div>

              <div className="etapes-list-edit">
                {formData.historiqueEtapes.map((etape, index) => (
                  <div key={index} className="etape-edit-item">
                    <input
                      type="text"
                      value={etape}
                      onChange={(e) => handleEtapesChange(index, e.target.value)}
                      className="etape-input"
                    />
                    <button type="button" onClick={() => removeEtape(index)} className="remove-etape-btn">
                      Supprimer
                    </button>
                  </div>
                ))}
                <button type="button" onClick={addEtape} className="add-etape-btn">
                  + Ajouter une etape
                </button>
              </div>
            </div>
          </div>

          <div className="modal-buttons">
            <button type="submit" className="save-btn">Enregistrer</button>
            <button type="button" onClick={onCancel} className="cancel-btn">Annuler</button>
          </div>
        </form>
      </div>
    </div>
  )
}

export default AdminDashboard