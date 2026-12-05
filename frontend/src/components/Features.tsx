import { BarChart3, CheckCircle2, Lightbulb, Users } from "lucide-react";
import audienceIllustration from "../assets/undraw_audience.svg";
import decisionIllustration from "../assets/undraw_decision.svg";
import feedbackIllustration from "../assets/undraw_feedback.svg";
import pollDataIllustration from "../assets/undraw_poll_data.svg";
import "../styles/features.styles.css";

const FEATURES = [
    {
        id: "decisions",
        title: "Make Better Decisions",
        description:
            "Turn questions into structured polls and gather meaningful opinions.",
        Icon: CheckCircle2,
        illustration: decisionIllustration,
    },
    {
        id: "audience",
        title: "Reach Your Audience",
        description:
            "Share polls easily with colleagues, friends, and communities.",
        Icon: Users,
        illustration: audienceIllustration,
    },
    {
        id: "poll-data",
        title: "See What People Think",
        description:
            "Understand responses through live results and analytics.",
        Icon: BarChart3,
        illustration: pollDataIllustration,
    },
    {
        id: "feedback",
        title: "Turn Feedback Into Insights",
        description:
            "Discover patterns and communicate outcomes.",
        Icon: Lightbulb,
        illustration: feedbackIllustration,
    },
];

export default function Features() {
    return (
        <section className="features-section">
            <div className="section-header">
                <h2 className="section-title">The Askello experience</h2>
                <p className="section-subtitle">
                    Everything you need to run polls and turn responses into clear decisions.
                </p>
            </div>

            <div className="features-grid">
                {FEATURES.map(({ id, title, description, Icon, illustration }) => (
                    <article key={id} className="feature-card">
                        <div className="feature-illustration-frame" aria-hidden="true">
                            <img
                                src={illustration}
                                alt=""
                                className="feature-illustration-img"
                                loading="lazy"
                            />
                        </div>

                        <div className="feature-card-body">
                            <div className="feature-title-row">
                                <h3 className="feature-title">{title}</h3>
                                <span className="feature-icon" aria-hidden="true">
                                    <Icon size={18} strokeWidth={2.1} />
                                </span>
                            </div>
                            <p className="feature-description">{description}</p>
                        </div>
                    </article>
                ))}
            </div>
        </section>
    );
}
