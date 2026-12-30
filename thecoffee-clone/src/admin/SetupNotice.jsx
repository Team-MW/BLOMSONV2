export default function SetupNotice({ title, message, children }) {
  return (
    <div className="adm-card adm-notice-card">
      <h1 className="adm-title adm-title--md">{title}</h1>
      <p className="adm-muted">{message}</p>
      {children && <div className="adm-actions adm-actions--center">{children}</div>}
    </div>
  )
}
