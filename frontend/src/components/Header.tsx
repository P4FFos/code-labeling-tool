interface HeaderProps {
  repoName: string
  setRepositoryId: (id: string) => void
  onLogout: () => void
}
function Header({ repoName, setRepositoryId, onLogout }: HeaderProps) {
  return (

    <header className="app-header">
      <h2>{repoName}</h2>
      <button onClick={() => setRepositoryId('')}>Change Repository</button>
      <button onClick={onLogout}>Logout</button>
    </header>
  )
}
export default Header