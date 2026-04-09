interface LoginPageProps {
  onSubmit: (e: React.FormEvent) => Promise<void>
  onCreateAccount: () => Promise<void>
  loading: boolean
  creating: boolean
  userName: string
  setUserName: (value: string) => void
  password: string
  setPassword: (value: string) => void
  error?: string
}

function LoginPage({ onSubmit, loading, userName, setPassword, setUserName, password, error, onCreateAccount, creating }: LoginPageProps) {
  const hasInput = userName.trim().length > 0 && password.trim().length > 0;
  return (
    <div className="repo-input-container" >
      <h1>Login Page</h1>
      <form onSubmit={onSubmit}>
        <input
          id="userName"
          type="text"
          value={userName}
          onChange={(e) => setUserName(e.target.value)}
          placeholder="Username"
          required
        />
        <input
          id="password"
          type="password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          placeholder="Password"
          required
        />
        <button type="submit" disabled={loading || !hasInput}>
          {loading ? 'Logging in' : 'Login'}
        </button>
        <button type="button" onClick={onCreateAccount} disabled={loading || creating || !hasInput}>
          {creating ? 'Creating' : 'Create Account'}
        </button>
      </form>
      {error ? <p className="error">{error}</p> : null}
    </div >
  )
}
export default LoginPage