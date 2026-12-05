import { Star } from 'lucide-react'
import type { PollResultsBreakdownProps } from '../types/poll.types'
import '../styles/poll.styles.css'

const getVoteCount = (opt: { votesCount?: number; votes?: number }): number => {
    return opt.votesCount || opt.votes || 0
}

export default function PollResultsBreakdown({
    questions,
    title = 'Results Breakdown',
    leadingBadgeText = 'Leading',
}: PollResultsBreakdownProps) {
    return (
        <>
            <div className="results-section-header">
                <h2 className="results-section-title">{title}</h2>
                <span className="results-count-pill">
                    {questions.length} {questions.length === 1 ? 'Question' : 'Questions'}
                </span>
            </div>

            <div className="results-questions-grid">
                {questions.map((q) => {
                    const questionTotalVotes = q.options.reduce(
                        (sum, opt) => sum + getVoteCount(opt),
                        0
                    )
                    const maxVotes =
                        q.options.length > 0
                            ? Math.max(0, ...q.options.map((opt) => getVoteCount(opt)))
                            : 0

                    return (
                        <div key={q.id} className="result-question-card">
                            <div className="result-question-header">
                                <div className="result-question-title-box">
                                    <span className="result-q-position">Q{q.position}</span>
                                    <h3 className="result-q-text">{q.question}</h3>
                                </div>
                                <div className="result-q-meta">
                                    <span className="result-chip">
                                        {q.selectionMode === 'MULTIPLE' ? 'Multi-select' : 'Single-select'}
                                    </span>
                                    <span className="result-votes-total">
                                        {questionTotalVotes} {questionTotalVotes === 1 ? 'vote' : 'votes'}
                                    </span>
                                </div>
                            </div>

                            <div className="result-options-list">
                                {q.options.map((opt) => {
                                    const count = getVoteCount(opt)
                                    const pct =
                                        questionTotalVotes > 0
                                            ? Math.round((count / questionTotalVotes) * 100)
                                            : 0
                                    const isLeading = count === maxVotes && maxVotes > 0

                                    return (
                                        <div
                                            key={opt.id}
                                            className={`result-option-row ${isLeading ? 'leading-option' : ''}`}
                                        >
                                            <div
                                                className="result-progress-fill"
                                                style={{ width: `${pct}%` }}
                                            />
                                            <div className="result-option-content">
                                                <div className="result-option-left">
                                                    <span className="result-option-text">{opt.text}</span>
                                                    {isLeading && (
                                                        <span className="leading-badge">
                                                            <Star size={10} strokeWidth={2.5} aria-hidden="true" />
                                                            {leadingBadgeText}
                                                        </span>
                                                    )}
                                                </div>
                                                <div className="result-option-right">
                                                    <span className="result-vote-count">
                                                        {count} {count === 1 ? 'vote' : 'votes'}
                                                    </span>
                                                    <span className="result-percentage">{pct}%</span>
                                                </div>
                                            </div>
                                        </div>
                                    )
                                })}
                            </div>
                        </div>
                    )
                })}
            </div>
        </>
    )
}
