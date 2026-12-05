import { Link, useNavigate } from '@tanstack/react-router'
import { LogIn, LogOut } from 'lucide-react'
import askelloLogo from '../assets/Askello_Logo.png'
import { useAuthStore } from '../store/auth.store'
import { logout as apiLogout } from '../services/auth.service'
import '../styles/Navbar.styles.css'

export default function Navbar() {
    const { isAuthenticated, logout } = useAuthStore()
    const navigate = useNavigate()

    const handleLogout = async () => {
        try {
            await apiLogout()
        } catch (error) {
            console.error('Failed to logout on server:', error)
            // Continue client-side logout even if server request fails
        } finally {
            logout()
            navigate({ to: '/' })
        }
    }

    return (
        <header className="navbar">
            <div className="navbar-container">
                {/* Left: Brand Logo */}
                <Link to="/" className="navbar-brand" aria-label="Askello home">
                    <img src={askelloLogo} alt="Askello" className="navbar-brand-logo" />
                </Link>

                {/* Center / Navigation Links */}
                <nav className="navbar-menu">
                    <ul className="navbar-links">
                        <li>
                            <Link to="/" activeOptions={{ exact: true }} activeProps={{ className: 'active' }} className="nav-link">
                                Home
                            </Link>
                        </li>
                        <li>
                            <Link to="/polls" activeOptions={{ exact: true }} activeProps={{ className: 'active' }} className="nav-link">
                                Explore
                            </Link>
                        </li>
                        {isAuthenticated && (
                            <>
                                <li>
                                    <Link to="/create-poll" activeOptions={{ exact: true }} activeProps={{ className: 'active' }} className="nav-link">
                                        Create
                                    </Link>
                                </li>
                                <li>
                                    <Link to="/dashboard" activeOptions={{ exact: true }} activeProps={{ className: 'active' }} className="nav-link">
                                        Dashboard
                                    </Link>
                                </li>
                            </>
                        )}
                    </ul>
                </nav>

                {/* Right: Actions (Login / Logout) */}
                <div className="navbar-actions">
                    {isAuthenticated ? (
                        <button type="button" className="nav-logout-btn" onClick={handleLogout} title="Log out">
                            <LogOut className="nav-logout-icon" strokeWidth={2} aria-hidden="true" />
                            <span>Logout</span>
                        </button>
                    ) : (
                        <Link to="/login" className="nav-login-btn">
                            <LogIn className="nav-action-icon" strokeWidth={2} aria-hidden="true" />
                            <span>Login</span>
                        </Link>
                    )}
                </div>
            </div>
        </header>
    )
}
