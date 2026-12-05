import { Link } from "@tanstack/react-router";
import askelloLogo from "../assets/Askello_Logo.png";
import { useAuthStore } from "../store/auth.store";
import "../styles/footer.styles.css";

export default function Footer() {
    const { isAuthenticated } = useAuthStore();
    const currentYear = new Date().getFullYear();

    const handleScrollToTop = () => {
        window.scrollTo({ top: 0, behavior: "smooth" });
    };

    return (
        <footer className="app-footer">
            <div className="footer-inner">
                <div className="footer-main">
                    {/* Left: Brand identity, concise purpose & proportional tally motif */}
                    <div className="footer-brand-block">
                        <Link to="/" className="footer-brand-link" aria-label="Askello home">
                            <img src={askelloLogo} alt="Askello" className="footer-brand-logo" />
                        </Link>

                        <p className="footer-summary">
                            Create polls, share them with a link, and watch verified votes tally in real time.
                        </p>

                        <div className="footer-tally-bars" aria-hidden="true">
                            <span className="footer-tally-track">
                                <span className="footer-tally-fill footer-tally-fill--lead" />
                            </span>
                            <span className="footer-tally-track">
                                <span className="footer-tally-fill footer-tally-fill--mid" />
                            </span>
                            <span className="footer-tally-track">
                                <span className="footer-tally-fill footer-tally-fill--tail" />
                            </span>
                        </div>
                    </div>

                    {/* Right: Real working navigation aligned to session state */}
                    <nav className="footer-nav-grid" aria-label="Footer navigation">
                        <div className="footer-nav-group">
                            <h2 className="footer-nav-heading">Explore</h2>
                            <ul className="footer-nav-list">
                                <li>
                                    <Link to="/" className="footer-link">
                                        Home
                                    </Link>
                                </li>
                                <li>
                                    <Link to="/polls" className="footer-link">
                                        Published Polls
                                    </Link>
                                </li>
                            </ul>
                        </div>

                        <div className="footer-nav-group">
                            <h2 className="footer-nav-heading">
                                {isAuthenticated ? "Workspace" : "Account"}
                            </h2>
                            <ul className="footer-nav-list">
                                {isAuthenticated ? (
                                    <>
                                        <li>
                                            <Link to="/create-poll" className="footer-link">
                                                Create Poll
                                            </Link>
                                        </li>
                                        <li>
                                            <Link to="/dashboard" className="footer-link">
                                                Dashboard
                                            </Link>
                                        </li>
                                    </>
                                ) : (
                                    <>
                                        <li>
                                            <Link to="/login" className="footer-link">
                                                Sign in
                                            </Link>
                                        </li>
                                        <li>
                                            <Link to="/register" className="footer-link">
                                                Create account
                                            </Link>
                                        </li>
                                    </>
                                )}
                            </ul>
                        </div>
                    </nav>
                </div>

                <div className="footer-bottom">
                    <p className="footer-copyright">
                        © {currentYear} Askello. Built for real-time community decisions.
                    </p>

                    <div className="footer-bottom-actions">
                        <span className="footer-status">
                            <span className="footer-status-dot" aria-hidden="true" />
                            Live tallying ready
                        </span>

                        <button
                            type="button"
                            className="footer-top-btn"
                            onClick={handleScrollToTop}
                        >
                            Back to top
                        </button>
                    </div>
                </div>
            </div>
        </footer>
    );
}
