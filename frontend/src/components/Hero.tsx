import { Link } from "@tanstack/react-router";
import {
    ArrowRight,
    BarChart2,
    LayoutDashboard,
    Plus,
    Share2,
    Sparkles,
    Zap,
} from "lucide-react";
import heroIllustration from "../assets/hero-image.svg";
import "../styles/hero.styles.css";

export default function Hero() {
    return (
        <section className="hero-band">
            {/* Multi-tone smooth sweeping waves with natural bottom fade */}
            <svg
                className="hero-bg-waves"
                viewBox="0 0 1440 560"
                preserveAspectRatio="none"
                aria-hidden="true"
            >
                <defs>
                    <linearGradient id="heroWaveFadeGrad" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="0%" stopColor="white" stopOpacity="0.85" />
                        <stop offset="48%" stopColor="white" stopOpacity="1" />
                        <stop offset="78%" stopColor="white" stopOpacity="0.52" />
                        <stop offset="93%" stopColor="white" stopOpacity="0.14" />
                        <stop offset="100%" stopColor="white" stopOpacity="0" />
                    </linearGradient>
                    <mask id="heroWaveMask">
                        <rect x="0" y="0" width="1440" height="560" fill="url(#heroWaveFadeGrad)" />
                    </mask>
                </defs>
                <g mask="url(#heroWaveMask)">
                    <path
                        d="M320 560 Q 900 512 1440 155 L 1440 560 Z"
                        fill="var(--secondary)"
                        fillOpacity="0.62"
                    />
                    <path
                        d="M680 560 Q 1100 508 1440 265 L 1440 560 Z"
                        fill="var(--primary)"
                        fillOpacity="0.38"
                    />
                    <path
                        d="M860 560 Q 1190 508 1440 328 L 1440 560 Z"
                        fill="var(--primary-active)"
                        fillOpacity="0.52"
                    />
                </g>
            </svg>

            <div className="hero-inner">
                {/* Left: Existing Hero Copy & CTAs */}
                <div className="hero-copy">
                    <span className="hero-pill">
                        <Sparkles size={14} strokeWidth={2.2} aria-hidden="true" />
                        Live &amp; Asynchronous Polling
                    </span>

                    <h1 className="hero-heading">
                        <span className="hero-heading-line">Gather opinions.</span>
                        <span className="hero-heading-line">
                            Make{" "}
                            <span className="hero-heading-highlight">
                                decisions
                                <svg
                                    className="hero-heading-underline"
                                    viewBox="0 0 220 14"
                                    fill="none"
                                    preserveAspectRatio="none"
                                    aria-hidden="true"
                                >
                                    <path
                                        d="M3 10.5 C68 3.5, 152 3.5, 217 9.5"
                                        stroke="var(--secondary)"
                                        strokeWidth="5"
                                        strokeLinecap="round"
                                    />
                                </svg>
                            </span>
                            , fast.
                        </span>
                    </h1>

                    <p className="hero-desc">
                        Askello is a focused polling platform — create, publish, and analyze
                        responses in minutes. No noise, just answers.
                    </p>

                    <div className="hero-cta-row">
                        <Link to="/create-poll" className="hero-btn-primary">
                            <Plus size={16} strokeWidth={2.4} aria-hidden="true" />
                            <span>Create a Poll</span>
                            <ArrowRight size={16} strokeWidth={2.2} aria-hidden="true" />
                        </Link>

                        <Link to="/polls" className="hero-btn-secondary">
                            <LayoutDashboard size={16} strokeWidth={2} aria-hidden="true" />
                            <span>Explore</span>
                        </Link>
                    </div>

                    <div className="hero-highlights">
                        <div className="hero-highlight-item">
                            <Zap size={17} strokeWidth={2.2} className="hero-highlight-icon" aria-hidden="true" />
                            <div>
                                <span className="hero-highlight-title">Super Fast</span>
                                <span className="hero-highlight-sub">Create in clicks</span>
                            </div>
                        </div>

                        <div className="hero-highlight-item">
                            <BarChart2 size={17} strokeWidth={2.2} className="hero-highlight-icon" aria-hidden="true" />
                            <div>
                                <span className="hero-highlight-title">Real-time Results</span>
                                <span className="hero-highlight-sub">See live insights</span>
                            </div>
                        </div>

                        <div className="hero-highlight-item">
                            <Share2 size={17} strokeWidth={2.2} className="hero-highlight-icon" aria-hidden="true" />
                            <div>
                                <span className="hero-highlight-title">Easy Sharing</span>
                                <span className="hero-highlight-sub">Share anywhere</span>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Right: Hero SVG Illustration */}
                <div className="hero-visual hero-visual--svg">
                    <img
                        src={heroIllustration}
                        alt="People collaborating on live polls"
                        className="hero-illustration-img"
                    />
                </div>
            </div>
            
        </section>
    );
}
