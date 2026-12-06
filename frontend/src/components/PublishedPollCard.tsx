import { useState } from 'react'
import { useNavigate } from '@tanstack/react-router'
import { useQueryClient } from '@tanstack/react-query'
import { ArrowRight, BarChart2, Check, Clock, FileText, Share2, Target, Users } from 'lucide-react'
import { getPollById } from '../services/poll.service'
import type { PollData, PublishedPollCardProps } from '../types/poll.types'
import { copyToClipboard } from '../utils/clipboard'



export default function PublishedPollCard({ poll }: PublishedPollCardProps) {
    const navigate = useNavigate()
    const queryClient = useQueryClient()
    const [copied, setCopied] = useState(false)

    const handlePrefetchPoll = () => {
        queryClient.prefetchQuery({
            queryKey: ['poll', poll.id],
            queryFn: async () => {
                const res = await getPollById(poll.id)
                const data: PollData = res?.data?.poll || res?.poll || res
                return data
            },
        })
    }

    const handleViewResult = () => {
        navigate({
            to: '/polls/$pollId',
            params: { pollId: poll.id },
        })
    }

    const handleCopyLink = async (e: React.MouseEvent) => {
        e.stopPropagation()
        const url = `${window.location.origin}/polls/${poll.id}`
        const success = await copyToClipboard(url)
        if (success) {
            setCopied(true)
            setTimeout(() => setCopied(false), 2000)
        }
    }

    const isExpired = Boolean(poll.isExpired || (poll.expiresAt && new Date() >= new Date(poll.expiresAt)))

    const formattedExpiry = poll.expiresAt
        ? new Date(poll.expiresAt).toLocaleDateString('en-US', {
            month: 'short',
            day: 'numeric',
            year: 'numeric',
        })
        : null

    const creatorName = poll.creator?.username || 'Community Member'
    const creatorInitial = creatorName.charAt(0).toUpperCase()
    const responseCount = poll._count?.responses ?? 0
    const questionCount = poll._count?.questions ?? 0

    return (
        <article
            className="published-poll-card"
            onClick={handleViewResult}
            onMouseEnter={handlePrefetchPoll}
            onFocus={handlePrefetchPoll}
            tabIndex={0}
            role="button"
            aria-label={isExpired ? `View results for ${poll.title}` : `Vote on ${poll.title}`}
            onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault()
                    handleViewResult()
                }
            }}
        >
            {/* Top Row: Type, Active/Expired Badge & Response Stats */}
            <div className="published-poll-header">
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap' }}>
                    <span className="poll-type-tag">
                        {poll.type === 'QUIZ' ? (
                            <>
                                <Target size={12} strokeWidth={2.5} aria-hidden="true" />
                                Quiz
                            </>
                        ) : (
                            <>
                                <BarChart2 size={12} strokeWidth={2.5} aria-hidden="true" />
                                Poll
                            </>
                        )}
                    </span>

                    <span className={`poll-status-badge ${isExpired ? 'poll-status-expired' : 'poll-status-active'}`}>
                        {!isExpired && <span className="poll-status-dot" />}
                        {isExpired ? 'Expired' : 'Active'}
                    </span>
                </div>

                <div className="poll-stats-pill" title={`${responseCount} total participant responses`}>
                    <Users size={13} strokeWidth={2} aria-hidden="true" />
                    <span>{responseCount} {responseCount === 1 ? 'vote' : 'votes'}</span>
                </div>
            </div>

            {/* Poll Title */}
            <h3 className="published-poll-title" title={poll.title}>
                {poll.title}
            </h3>

            {/* Creator and Expiration Metadata */}
            <div className="published-poll-meta">
                {/* Creator info */}
                <div className="poll-creator-item" title={`Created by ${creatorName}`}>
                    <div className="creator-avatar" aria-hidden="true">
                        {creatorInitial}
                    </div>
                    <span className="creator-name">@{creatorName}</span>
                </div>

                {/* Expiry date */}
                {formattedExpiry && (
                    <div
                        className="poll-expiry-item"
                        title={isExpired ? `Poll expired on ${formattedExpiry}` : `Poll expires on ${formattedExpiry}`}
                    >
                        <Clock size={13} strokeWidth={2} aria-hidden="true" />
                        <span>{isExpired ? 'Expired:' : 'Expires:'} {formattedExpiry}</span>
                    </div>
                )}

                {/* Questions count */}
                {questionCount > 0 && (
                    <div className="poll-questions-count" title={`${questionCount} questions in this poll`}>
                        <FileText size={13} strokeWidth={2} aria-hidden="true" />
                        <span>{questionCount} {questionCount === 1 ? 'question' : 'questions'}</span>
                    </div>
                )}
            </div>

            {/* Card Footer: View Result button & Share */}
            <div className="published-poll-footer">
                <button
                    type="button"
                    id={`view-result-${poll.id}`}
                    className="btn-view-result"
                    onClick={(e) => {
                        e.stopPropagation()
                        handleViewResult()
                    }}
                >
                    <span>{isExpired ? 'View Result' : 'Vote Now'}</span>
                    <ArrowRight size={15} strokeWidth={2.2} className="btn-arrow-icon" aria-hidden="true" />
                </button>

                <button
                    type="button"
                    className={`btn-share-icon ${copied ? 'copied' : ''}`}
                    onClick={handleCopyLink}
                    title={copied ? 'Link copied!' : isExpired ? 'Share poll result' : 'Share poll'}
                    aria-label={isExpired ? 'Share poll result link' : 'Share poll link'}
                >
                    {copied ? (
                        <Check size={14} strokeWidth={2.5} aria-hidden="true" />
                    ) : (
                        <Share2 size={14} strokeWidth={2} aria-hidden="true" />
                    )}
                </button>
            </div>
        </article>
    )
}
