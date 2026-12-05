import { Link } from "@tanstack/react-router";
import { ArrowRight, BarChart3, Plus, Rocket, Share2, Sparkles } from "lucide-react";
import Hero from "../components/Hero";
import Features from "../components/Features";
import "../styles/home.styles.css";

export default function Home() {
    return (
        <main className="home-page">
            <Hero />

            <div className="home-container">

            <Features />

            {/* Create Poll CTA */}
            <section className="cta-section">
                <div className="cta-bg-decor" aria-hidden="true">
                    <BarChart3 size={120} strokeWidth={1.3} className="cta-decor-icon cta-decor-icon--chart" />
                    <Share2 size={84} strokeWidth={1.3} className="cta-decor-icon cta-decor-icon--share" />
                    <Sparkles size={64} strokeWidth={1.4} className="cta-decor-icon cta-decor-icon--sparkle" />
                </div>

                <div className="cta-content">
                    <div className="cta-icon-badge" aria-hidden="true">
                        <Rocket size={22} strokeWidth={2.2} />
                    </div>

                    <div className="cta-text-group">
                        <h2 className="cta-title">Ready to launch your next poll?</h2>
                        <p className="cta-subtitle">
                            Set up your first poll in seconds and start collecting meaningful feedback immediately.
                        </p>
                    </div>
                </div>

                <div className="cta-action-wrap">
                    <Link className="cta-btn" to="/create-poll">
                        <Plus size={17} strokeWidth={2.4} aria-hidden="true" />
                        <span>Create Poll Now</span>
                        <ArrowRight size={17} strokeWidth={2.2} className="cta-btn-arrow" aria-hidden="true" />
                    </Link>
                </div>
            </section>

            </div>
        </main>
    );
}
