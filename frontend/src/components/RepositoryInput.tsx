interface RepositoryInputProps {
  onSubmit: (e: React.FormEvent) => Promise<void>
  loading: boolean
  repoUrl: string
  setRepoUrl: (url: string) => void
}

function RepositoryInput({ loading, repoUrl, setRepoUrl, onSubmit }: RepositoryInputProps) {
  return (
    <div className="repo-input-container">
      <h1>Code Labeling Tool</h1>
      <form onSubmit={onSubmit}>
        <input
          id="repoUrl"
          type="url"
          value={repoUrl}
          onChange={(e) => setRepoUrl(e.target.value)}
          placeholder="https://github.com/username/repository"
          required
        />
        <button type="submit" disabled={loading}>
          {loading ? 'Loading...' : 'Load Repository'}
        </button>
      </form>
    </div>
  )
}

export default RepositoryInput
