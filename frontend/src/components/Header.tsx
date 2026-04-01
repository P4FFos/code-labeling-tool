interface HeaderProps {
  repoName: string
  setRepositoryId: (id: string) => void
}
function Header({ repoName, setRepositoryId }: HeaderProps) {
  return (

    <header className="app-header">
      <h2>{repoName}</h2>
      <button onClick={() => setRepositoryId('')}>Change Repository</button>
    </header>
  )
}
export default Header