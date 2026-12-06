import { useState, useEffect } from 'react'
import { useParams, useNavigate } from '@tanstack/react-router'
import { useQuery, useQueryClient } from '@tanstack/react-query'
import type { AxiosError } from 'axios'
import { BarChart2, Check, Copy, Crown, Hourglass, Lock, Target, User } from 'lucide-react'
import { getPollById } from '../services/poll.service'
import { useAuthStore } from '../store/auth.store'
import '../styles/poll.styles.css'
import { submitPollResponse } from '../services/response.service'
import { toast } from 'sonner'
import PollResultsBreakdown from '../components/PollResultsBreakdown'
import type { PollData } from '../types/poll.types'
import { copyToClipboard } from '../utils/clipboard'



export default function Poll() {
    const { pollId } = useParams({ from: '/polls/$pollId' })
    const navigate = useNavigate()
    const { isAuthenticated, user } = useAuthStore()
    const queryClient = useQueryClient()

    const [copied, setCopied] = useState<boolean>(false)
    const [answers, setAnswers] = useState<Record<string, string[]>>({})
    const [isSubmitting, setIsSubmitting] = useState<boolean>(false)
    const [isSubmitted, setIsSubmitted] = useState<boolean>(false)

    const {
        data: poll,
        isPending: loading,
        error: queryError,
        refetch,
    } = useQuery({
        queryKey: ['poll', pollId],
        queryFn: async () => {
            const res = await getPollById(pollId)
            const data: PollData = res?.data?.poll || res?.poll || res
            return data
        },
        enabled: Boolean(pollId),
    })

    const error = queryError
        ? ((queryError as AxiosError<{ message?: string }>)?.response?.data?.message || queryError.message || 'Failed to load poll')
        : null

    const viewMode: 'questions' | 'result' = poll?.isExpired ? 'result' : 'questions'

    useEffect(() => {
        if (!poll) return

        // If creator, automatically redirect to dedicated Analytics dashboard
        const isCreator = Boolean(user?.id && poll.creator?.id === user.id)
        if (isCreator) {
            navigate({
                to: '/analytics/$pollId',
                params: { pollId },
            })
        }
    }, [poll, user?.id, pollId, navigate])

    const requiresLoginToVote = poll?.responseMode === 'AUTHENTICATED' && !isAuthenticated

    const handleGoToLogin = () => {
        navigate({
            to: '/login',
            search: { returnTo: `/polls/${pollId}` },
        })
    }

    const handleSubmitResponse = async () => {
        if (!pollId || !poll) return

        if (poll.responseMode === 'AUTHENTICATED' && !isAuthenticated) {
            toast.info('Please log in to vote on this poll.')
            handleGoToLogin()
            return
        }

        const backendAnswers = Object.entries(answers).flatMap(([questionId, optionIds]) =>
            optionIds.map((optionId) => ({ questionId, optionId }))
        )

        if (backendAnswers.length === 0) {
            toast.warning('Please select at least one option before submitting.')
            return
        }

        const requiredQuestions = poll.questions.filter((q) => q.isRequired)

        for (const q of requiredQuestions) {
            const hasAnswer = answers[q.id] && answers[q.id].length > 0
            if (!hasAnswer) {
                toast.error(`Please answer the required question: "${q.question}"`)
                return
            }
        }

        try {
            setIsSubmitting(true)
            const res = await submitPollResponse(pollId, { answers: backendAnswers }, poll.responseMode)

            if (res.success) {
                setIsSubmitted(true)
                queryClient.invalidateQueries({ queryKey: ['poll', pollId] })
                queryClient.invalidateQueries({ queryKey: ['published-polls'] })
            }
        } catch (error) {
            console.error(error)
            const axiosErr = error as AxiosError<{ message?: string }>
            const errorMessage =
                axiosErr?.response?.data?.message ||
                axiosErr?.message ||
                'Failed to submit response'
            toast.error(errorMessage)
        } finally {
            setIsSubmitting(false)
        }
    }



    const handleOptionToggle = (questionId: string, optionId: string, selectionMode: string) => {
        setAnswers((prev) => {
            const current = prev[questionId] || []
            if (selectionMode === 'MULTIPLE') {
                const exists = current.includes(optionId)
                const next = exists ? current.filter((id) => id !== optionId) : [...current, optionId]
                return { ...prev, [questionId]: next }
            } else {
                return { ...prev, [questionId]: [optionId] }
            }
        })
    }



    const handleCopyLink = async () => {
        const success = await copyToClipboard(window.location.href)
        if (success) {
            setCopied(true)
            setTimeout(() => setCopied(false), 2000)
        }
    }

    // ── 1. Loading State ──────────────────────────────────────
    if (loading) {
        return (
            <div className="poll-page-container">
                <div className="poll-loading-box">
                    <div className="poll-spinner" />
                    <p>Loading poll details...</p>
                </div>
            </div>
        )
    }

    // ── 2. Error State ────────────────────────────────────────
    if (error || !poll) {
        return (
            <div className="poll-page-container">
                <div className="poll-error-box">
                    <h3>Unable to Load Poll</h3>
                    <p>{error || 'Poll not found or unavailable'}</p>
                    <button className="poll-retry-btn" onClick={() => refetch()}>
                        Try Again
                    </button>
                </div>
            </div>
        )
    }

    // ── 3. Submitted Success View ─────────────────────────────
    if (isSubmitted) {
        return (
            <div className="poll-page-container">
                <div className="poll-success-box">
                    <div className="poll-success-icon">
                        <Check size={28} strokeWidth={2.5} aria-hidden="true" />
                    </div>
                    <h2 className="poll-success-title">Poll Response Submitted!</h2>
                    <p className="poll-success-desc">
                        Thank you for your response. Your answers for <strong>"{poll.title}"</strong> have been recorded.
                    </p>
                    <div style={{ display: 'flex', gap: '10px', justifyContent: 'center', marginTop: '18px' }}>
                        <button
                            type="button"
                            className="poll-retry-btn"
                            onClick={() => navigate({ to: '/polls' })}
                        >
                            Browse More Polls
                        </button>
                    </div>
                </div>
            </div>
        )
    }

    // ── 4. Result View (Creator or Expired) ────────────────────
    if (viewMode === 'result') {
        const totalResponses = poll.totalResponses ?? 0

        return (
            <div className="poll-page-container">
                {/* Poll Header Card */}
                <div className="poll-header-card">
                    <div className="poll-badges-row">
                        {Boolean(user?.id && poll.creator?.id === user.id) && (
                            <span className="poll-badge badge-creator">
                                <Crown size={13} strokeWidth={2.2} aria-hidden="true" /> Creator View
                            </span>
                        )}
                        {poll.isExpired ? (
                            <span className="poll-badge badge-expired">
                                <span className="badge-dot" /> Closed
                            </span>
                        ) : (
                            <span className="poll-badge badge-active">
                                <span className="badge-dot" /> Live Poll
                            </span>
                        )}
                        <span className="poll-badge badge-mode">
                            {poll.responseMode === 'AUTHENTICATED' ? (
                                <>
                                    <Lock size={13} strokeWidth={2.2} aria-hidden="true" /> Authenticated
                                </>
                            ) : (
                                <>
                                    <User size={13} strokeWidth={2.2} aria-hidden="true" /> Anonymous
                                </>
                            )}
                        </span>
                        <span className="poll-badge badge-mode">
                            {poll.type === 'QUIZ' ? (
                                <>
                                    <Target size={13} strokeWidth={2.2} aria-hidden="true" /> Quiz
                                </>
                            ) : (
                                <>
                                    <BarChart2 size={13} strokeWidth={2.2} aria-hidden="true" /> Poll
                                </>
                            )}
                        </span>
                    </div>

                    <h1 className="poll-header-title">{poll.title}</h1>

                    <div className="poll-meta-row">
                        <div className="poll-meta-left">
                            <span className="poll-meta-item">
                                <strong>Created by:</strong> @{poll.creator?.username || 'Unknown'}
                            </span>
                            <span className="poll-meta-item">
                                <strong>Total Responses:</strong> {totalResponses}
                            </span>
                            {poll.expiresAt && (
                                <span className="poll-meta-item">
                                    <strong>{poll.isExpired ? 'Ended on:' : 'Expires:'}</strong>{' '}
                                    {new Date(poll.expiresAt).toLocaleDateString(undefined, {
                                        month: 'short',
                                        day: 'numeric',
                                        year: 'numeric',
                                    })}
                                </span>
                            )}
                        </div>

                        <button
                            type="button"
                            className={`poll-share-btn ${copied ? 'copied' : ''}`}
                            onClick={handleCopyLink}
                            title="Copy shareable link"
                        >
                            {copied ? (
                                <>
                                    <Check size={15} strokeWidth={2.5} aria-hidden="true" />
                                    Copied!
                                </>
                            ) : (
                                <>
                                    <Copy size={15} strokeWidth={2} aria-hidden="true" />
                                    Share Link
                                </>
                            )}
                        </button>
                    </div>
                </div>

                {/* Informational Banner */}
                {poll.isExpired && (
                    <div className="poll-notice-banner banner-expired">
                        <Hourglass size={16} strokeWidth={2.2} className="banner-icon" aria-hidden="true" />
                        <div>
                            <strong>Poll Closed:</strong> This poll is no longer accepting new submissions. Below are the final verified results.
                        </div>
                    </div>
                )}

                {/* Results Section */}
                <PollResultsBreakdown questions={poll.questions} />
            </div>
        )
    }

    // ── 4. Questions View (Participant answering poll) ────────
    return (
        <div className="poll-page-container">
            {/* Poll Header Card */}
            <div className="poll-header-card">
                <div className="poll-badges-row">
                    <span className="poll-badge badge-active">
                        <span className="badge-dot" /> Live Poll
                    </span>
                    <span className="poll-badge badge-mode">
                        {poll.responseMode === 'AUTHENTICATED' ? (
                            <>
                                <Lock size={13} strokeWidth={2.2} aria-hidden="true" /> Authenticated
                            </>
                        ) : (
                            <>
                                <User size={13} strokeWidth={2.2} aria-hidden="true" /> Anonymous
                            </>
                        )}
                    </span>
                    <span className="poll-badge badge-mode">
                        {poll.type === 'QUIZ' ? (
                            <>
                                <Target size={13} strokeWidth={2.2} aria-hidden="true" /> Quiz
                            </>
                        ) : (
                            <>
                                <BarChart2 size={13} strokeWidth={2.2} aria-hidden="true" /> Poll
                            </>
                        )}
                    </span>
                </div>

                <h1 className="poll-header-title">{poll.title}</h1>

                <div className="poll-meta-row">
                    <div className="poll-meta-left">
                        <span className="poll-meta-item">
                            <strong>Created by:</strong> @{poll.creator?.username || 'Unknown'}
                        </span>
                        {poll.expiresAt && (
                            <span className="poll-meta-item">
                                <strong>Expires:</strong>{' '}
                                {new Date(poll.expiresAt).toLocaleDateString(undefined, {
                                    month: 'short',
                                    day: 'numeric',
                                    year: 'numeric',
                                })}
                            </span>
                        )}
                    </div>

                    <button
                        type="button"
                        className={`poll-share-btn ${copied ? 'copied' : ''}`}
                        onClick={handleCopyLink}
                        title="Copy shareable link"
                    >
                        {copied ? (
                            <>
                                <Check size={15} strokeWidth={2.5} aria-hidden="true" />
                                Copied!
                            </>
                        ) : (
                            <>
                                <Copy size={15} strokeWidth={2} aria-hidden="true" />
                                Share Link
                            </>
                        )}
                    </button>
                </div>
            </div>

            {/* Login Required Notice for Active Authenticated Polls */}
            {requiresLoginToVote && (
                <div className="poll-notice-banner banner-creator" style={{ alignItems: 'center', justifyContent: 'space-between' }}>
                    <div style={{ display: 'flex', alignItems: 'flex-start', gap: '10px' }}>
                        <Lock size={16} strokeWidth={2.2} className="banner-icon" aria-hidden="true" />
                        <div>
                            <strong>Sign in required to vote:</strong> This poll only accepts votes from logged-in users.
                        </div>
                    </div>
                    <button
                        type="button"
                        className="poll-retry-btn"
                        onClick={handleGoToLogin}
                    >
                        Log in to Vote
                    </button>
                </div>
            )}

            {/* Questions Section Header */}
            <div className="results-section-header">
                <h2 className="results-section-title">Questions</h2>
                <span className="results-count-pill">
                    {poll.questions.length} {poll.questions.length === 1 ? 'Question' : 'Questions'}
                </span>
            </div>

            {/* Questions List */}
            <div className="results-questions-grid">
                {poll.questions.map((q) => {
                    const isMulti = q.selectionMode === 'MULTIPLE'
                    const selectedOptions = answers[q.id] || []

                    return (
                        <div key={q.id} className="poll-question-card">
                            <div className="result-question-header">
                                <div className="result-question-title-box">
                                    <span className="result-q-position">Q{q.position}</span>
                                    <h3 className="result-q-text">
                                        {q.question}
                                        {q.isRequired && <span className="required-star">*</span>}
                                    </h3>
                                </div>
                                <div className="result-q-meta">
                                    <span className="result-chip">
                                        {isMulti ? 'Multi-select' : 'Single-select'}
                                    </span>
                                    {q.isRequired && <span className="result-chip required-chip">Required</span>}
                                </div>
                            </div>

                            <div className="poll-options-list">
                                {q.options.map((opt, optIndex) => {
                                    const isSelected = selectedOptions.includes(opt.id)
                                    const optionLetter = String.fromCharCode(65 + optIndex)

                                    return (
                                        <button
                                            type="button"
                                            key={opt.id}
                                            className={`poll-option-btn ${isSelected ? 'selected' : ''}`}
                                            onClick={() => handleOptionToggle(q.id, opt.id, q.selectionMode)}
                                        >
                                            <span className={`poll-option-indicator ${isMulti ? 'square' : ''}`}>
                                                {isSelected && !isMulti && <span className="poll-option-indicator-inner" />}
                                                {isSelected && isMulti && (
                                                    <Check size={12} strokeWidth={3.5} aria-hidden="true" />
                                                )}
                                            </span>
                                            <span className="poll-option-letter">{optionLetter}</span>
                                            <span className="poll-option-text">{opt.text}</span>
                                        </button>
                                    )
                                })}
                            </div>
                        </div>
                    )
                })}
            </div>

            {/* Submit Button */}
            <div className="poll-submit-bar">
                {requiresLoginToVote ? (
                    <button
                        type="button"
                        className="poll-submit-btn"
                        onClick={handleGoToLogin}
                    >
                        Log in to Vote
                    </button>
                ) : (
                    <button
                        type="button"
                        className="poll-submit-btn"
                        disabled={isSubmitting}
                        onClick={handleSubmitResponse}
                    >
                        {isSubmitting ? 'Submitting...' : 'Submit'}
                    </button>
                )}
            </div>
        </div>
    )
}


