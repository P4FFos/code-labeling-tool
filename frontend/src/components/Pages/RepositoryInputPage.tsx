import { X, LogOut } from 'lucide-react'

type UserRepository = { id: string, name: string, url: string, createdAt: string }
// Repository input page props interface
interface RepositoryInputProps {
  onSubmit: (e: React.FormEvent) => Promise<void>
  loading: boolean
  repoUrl: string
  setRepoUrl: (url: string) => void
  repositories: UserRepository[]
  reposLoading: boolean
  reposError: string
  parsingError: string
  onOpenRepository: (id: string, name: string) => void
  onDeleteRepository: (id: string, name: string) => void
  onLogout: () => void
}
// Repository input page component
function RepositoryInput({ loading, repoUrl, setRepoUrl, onSubmit, reposError, parsingError, repositories, reposLoading, onOpenRepository, onDeleteRepository, onLogout }: RepositoryInputProps) {
  return (
    // Container for the repository input page
    <div className="repo-input-container">
      <button className="repo-input-logout" onClick={onLogout}>
        <LogOut size={16} /> Log out
      </button>
      <h1>Code Labeling Tool</h1>
      <div className="repo-input-box">
        {/* Form for the repository input page */}
        <form onSubmit={onSubmit}>
          {/* Repository URL input field */}
          <input
            id="repoUrl"
            type="url"
            value={repoUrl}
            onChange={(e) => setRepoUrl(e.target.value)}
            placeholder="https://github.com/username/repository"
            required
          />
          <button type="submit" disabled={loading}>
            {loading ? 'Parsing...' : 'Parse Repository'}
          </button>
        </form>
        <hr className="repo-divider" />
        {/* Repository history */}
        <div className="repo-history">
        <h3>Your repositories</h3>
        {reposLoading && <p>Repositories are loading</p>}
        {reposError && <p className="error">{reposError}</p>}
        {!reposLoading && !reposError && repositories.length === 0 && (<p>No parsed repositories</p>)}
        {/* List of repositories */}
        {!reposLoading && !reposError && repositories.length > 0 && (
          <ul>
            {repositories.map((repo) => (
              <li key={repo.id} className="repo-history-item">
                <div>
                  <strong>{repo.name}</strong>
                  <p>{repo.url}</p>
                </div>
                <button type="button" onClick={() => onOpenRepository(repo.id, repo.name)}>Open</button>
                <button type="button" id="deleteRepoButton" className="icon-button" title="Delete repository" onClick={() => onDeleteRepository(repo.id, repo.name)}>
                  <X size={16} />
                </button>
              </li>
            ))}
          </ul>
        )}
        {/* Repository parsing error */}
        {parsingError && (
          <div className='error'>
            {parsingError}
          </div>
        )}
      </div>
      </div>
    </div>
  )
}

export default RepositoryInput
