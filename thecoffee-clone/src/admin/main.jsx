import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { ClerkProvider } from '@clerk/react'
import { frFR } from '@clerk/localizations'
import '../index.css'
import './admin.css'
import AdminApp from './AdminApp'
import SetupNotice from './SetupNotice'

const PUBLISHABLE_KEY = import.meta.env.VITE_CLERK_PUBLISHABLE_KEY

createRoot(document.getElementById('root')).render(
  <StrictMode>
    {PUBLISHABLE_KEY ? (
      <ClerkProvider publishableKey={PUBLISHABLE_KEY} localization={frFR} afterSignOutUrl="/admin/">
        <AdminApp />
      </ClerkProvider>
    ) : (
      <div className="adm-page adm-page--center">
        <SetupNotice
          title="Clerk n'est pas configuré"
          message="La variable VITE_CLERK_PUBLISHABLE_KEY est absente du build. Ajoute-la dans les variables d'environnement Vercel puis redéploie."
        />
      </div>
    )}
  </StrictMode>,
)
