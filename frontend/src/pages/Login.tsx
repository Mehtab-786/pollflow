import { useState } from "react"
import type { AxiosError } from "axios"
import * as authService from '../services/auth.service'
import { useAuthStore } from "../store/auth.store"
import { useNavigate, useRouter, useSearch } from "@tanstack/react-router"
import '../styles/auth.styles.css'
import { toast } from "sonner"

export default function Login() {
    const [email, setEmail] = useState('')
    const [password, setPassword] = useState('')
    const [isLoading, setIsLoading] = useState(false)
    const [error, setError] = useState('')

    const navigate = useNavigate()
    const router = useRouter()
    const search = useSearch({ strict: false }) as { returnTo?: string; redirect?: string }
    const returnTo = search?.returnTo || search?.redirect
    const { login } = useAuthStore()

    const handleSubmit = async (e: React.SubmitEvent) => {
        e.preventDefault()
        setIsLoading(true)
        setError('')

        try {
            const { success, data } = await authService.login({ email, password })

            if (success) {
                login(data)
                toast.success(`Welcome back, ${data.username}!`)
                if (returnTo && returnTo.startsWith('/')) {
                    router.history.push(returnTo)
                } else {
                    navigate({ to: '/' })
                }
            }
        } catch (err) {
            const axiosErr = err as AxiosError<{ message?: string }>
            const errorMessage =
                axiosErr?.response?.data?.message ||
                axiosErr?.message ||
                'Invalid email or password'
            setError(errorMessage)
        } finally {
            setIsLoading(false)
        }
    }

    return (
        <div className="auth-page">
            <form onSubmit={handleSubmit} className="auth-card">
                <div className="auth-header">
                    <h1 className="auth-title">Sign In</h1>
                    <p className="auth-subtitle">Welcome back! Please enter your details</p>
                </div>

                {error && (
                    <div className="auth-error">
                        {error}
                    </div>
                )}

                <div className="auth-field">
                    <label htmlFor="email" className="auth-label">
                        Email
                    </label>
                    <input
                        id="email"
                        type="email"
                        value={email}
                        placeholder="Enter your email"
                        onChange={(e) => setEmail(e.target.value)}
                        className="auth-input"
                        required
                    />
                </div>

                <div className="auth-field">
                    <label htmlFor="password" className="auth-label">
                        Password
                    </label>
                    <input
                        id="password"
                        type="password"
                        value={password}
                        placeholder="••••••••"
                        onChange={(e) => setPassword(e.target.value)}
                        className="auth-input"
                        required
                    />
                </div>

                <button
                    type="submit"
                    disabled={isLoading}
                    className="auth-btn-primary"
                >
                    {isLoading ? 'Signing in...' : 'Sign In'}
                </button>

                <button
                    type="button"
                    onClick={() => navigate({ to: '/register', search: returnTo ? { returnTo } : undefined })}
                    className="auth-btn-secondary"
                >
                    Don't have an account? Sign Up
                </button>
            </form>
        </div>
    )
}
