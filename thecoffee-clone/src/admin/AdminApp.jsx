import { SignIn, UserButton, useAuth } from '@clerk/react'
import Dashboard from './Dashboard'
import { Spinner } from './icons'

function Brand({ small = false }) {
  return (
    <a href="/" className={`adm-brand ${small ? 'adm-brand--small' : ''}`} title="Retour au site">
      <img src="/logo-blossom.png" alt="" className="adm-brand__logo" />
      <span>
        <span className="adm-brand__name">Blossom</span>
        <span className="adm-brand__sub">Espace admin</span>
      </span>
    </a>
  )
}

export default function AdminApp() {
  const { isLoaded, isSignedIn } = useAuth()

  if (!isLoaded) {
    return (
      <div className="adm-page adm-page--center">
        <Spinner size={32} label="Chargement" />
      </div>
    )
  }

  if (!isSignedIn) {
    return (
      <div className="adm-page adm-page--center adm-signin">
        <Brand />
        <SignIn routing="hash" />
        <a href="/" className="adm-link">← Retour au site</a>
      </div>
    )
  }

  return (
    <div className="adm-page">
      <header className="adm-header">
        <div className="adm-header__inner">
          <Brand small />
          <a href="/#menu" target="_blank" rel="noopener noreferrer" className="adm-btn adm-btn--ghost adm-hide-mobile">
            Voir le site ↗
          </a>
          <UserButton />
        </div>
      </header>
      <Dashboard />
    </div>
  )
}
