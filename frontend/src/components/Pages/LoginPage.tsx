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
// Login page component
function LoginPage({ onSubmit, loading, userName, setPassword, setUserName, password, error, onCreateAccount, creating }: LoginPageProps) {
  // Check if there is input in the username and password fields
  const hasInput = userName.trim().length > 0 && password.trim().length > 0;
  return (
    // Container for the login page
    <div className="repo-input-container" >
      <h1>Login Page</h1>
      <div className="login-box">
        {/* Form for the login page */}
        <form onSubmit={onSubmit} className="login-form">
          {/* Input fields */}
          <div className="login-inputs">
            {/* Username input field */}
            <input
              id="userName"
              type="text"
              value={userName}
              onChange={(e) => setUserName(e.target.value)}
              placeholder="Username"
              required
            />
            {/* Password input field */}
            <input
              id="password"
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Password"
              required
            />
          </div>
          {/* Buttons */}
          <div className="login-buttons">
            {/* Login button */}
            <button type="submit" disabled={loading || !hasInput}>
              {loading ? 'Logging in' : 'Login'}
            </button>
            {/* Create account button */}
            <button type="button" onClick={onCreateAccount} disabled={loading || creating || !hasInput}>
              {creating ? 'Creating' : 'Create Account'}
            </button>
          </div>
        </form>
        {/* Error message */}
        {error ? <p className="error">{error}</p> : null}
      </div>
    </div>
  )
}
export default LoginPage