interface HeaderProps {
  repoName: string
  setRepositoryId: (id: string) => void
  onLogout: () => void
}
// Header component
function Header({ repoName, setRepositoryId, onLogout }: HeaderProps) {
  return (
    // Header container
    <header className="app-header">
      <h2>{repoName}</h2>
      {/* Change repository button */}
      <button onClick={() => setRepositoryId('')}>Change Repository</button>
      {/* Logout button */}
      <button onClick={onLogout}>Logout</button>
    </header>
  )
}
export default Header