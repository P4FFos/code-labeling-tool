import { useState, useEffect } from 'react'

type UserRepository = {
    id: string
    name: string
    url: string
    createdAt: string
}

// Custom hook for authentication and user management
export function useAuth() {
    // User authentication state
    const [userId, setUserId] = useState('')

    // Form input states
    const [userName, setUserName] = useState('')
    const [password, setPassword] = useState('')

    // Login operation states
    const [loginLoading, setLoginLoading] = useState(false)
    const [loginError, setLoginError] = useState('')

    // Account creation state
    const [creating, setCreating] = useState(false)

    // User repositories state
    const [userRepositories, setUserRepositories] = useState<UserRepository[]>([])
    const [reposLoading, setReposLoading] = useState(false)
    const [reposError, setReposError] = useState('')

    // Fetch user repositories when userId changes
    useEffect(() => {
        if (userId) {
            handleUserRepositories(userId)
        }
    }, [userId])

    // Handle user login
    const handleLogin = async (e: React.FormEvent) => {
        e.preventDefault()
        setLoginError('')

        // Trim whitespace from inputs
        const trimmedUserName = userName.trim()
        const trimmedPassword = password.trim()

        // Validate inputs
        if (!trimmedPassword || !trimmedUserName) {
            setLoginError('Username and password are required')
            return
        }

        setLoginLoading(true)

        try {
            // Send login request to backend
            const response = await fetch('http://localhost:3000/api/users/login', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ userName: trimmedUserName, password: trimmedPassword }),
            })

            // Handle login failure
            if (!response.ok) throw new Error('Invalid Username/Password')

            // Extract user ID from response
            const res = await response.json()
            setUserId(res.id)

            // Clear password for security
            setPassword('')
        } catch (error) {
            setLoginError(error instanceof Error ? error.message : 'Login failed')
        } finally {
            setLoginLoading(false)
        }
    }

    // Handle user logout
    const handleLogout = () => {
        setUserId('')
        setUserName('')
        setPassword('')
        setUserRepositories([])
        setReposError('')
        setLoginError('')
    }

    // Handle account creation
    const handleCreateAccount = async () => {
        setLoginError('')

        // Trim whitespace from inputs
        const trimmedUserName = userName.trim()
        const trimmedPassword = password.trim()

        // Validate inputs
        if (!trimmedPassword || !trimmedUserName) {
            setLoginError('Username and password are required')
            return
        }

        setCreating(true)

        try {
            // Send account creation request to backend
            const response = await fetch('http://localhost:3000/api/users', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ userName: trimmedUserName, password: trimmedPassword }),
            })

            // Handle creation failure
            if (!response.ok) throw new Error('Cant create account')

            // Auto-login after successful account creation
            const res = await response.json()
            setUserId(res.id)

            // Clear password for security
            setPassword('')
        } catch (error) {
            setLoginError(error instanceof Error ? error.message : 'Create account failed')
        } finally {
            setCreating(false)
        }
    }

    // Fetch user repositories
    const handleUserRepositories = async (currentUserId: string) => {
        if (!currentUserId) return
        setReposLoading(true)
        setReposError('')

        try {
            // Fetch user data including repositories
            const response = await fetch(`http://localhost:3000/api/users/${currentUserId}`)
            if (!response.ok) throw new Error('Failed to load repositories')

            // Extract repositories from response
            const res = await response.json()
            setUserRepositories(res.repositories || [])
        } catch (error) {
            setReposError(error instanceof Error ? error.message : 'Failed to load repositories')
        } finally {
            setReposLoading(false)
        }
    }

    // Return all state and handlers for use in components
    return {
        userId,
        userName,
        setUserName,
        password,
        setPassword,
        loginLoading,
        loginError,
        creating,
        userRepositories,
        reposLoading,
        reposError,
        handleLogin,
        handleLogout,
        handleCreateAccount,
    }
}
