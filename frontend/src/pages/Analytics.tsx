import { useState, useEffect } from 'react'
import { useParams, useNavigate, Link } from '@tanstack/react-router'
import { useQuery, useQueryClient } from '@tanstack/react-query'
import type { AxiosError } from 'axios'
import { ArrowLeft, BarChart2, Check, Copy, Crown, FileEdit, Lock, Target, User, Zap } from 'lucide-react'
import { getPollAnalytics } from '../services/poll.service'
import { refreshAuthToken } from '../services/api/axios'
import { socket } from '../socket/socket'
import PollResultsBreakdown from '../components/PollResultsBreakdown'
import '../styles/poll.styles.css'
import type { AnalyticsData } from '../types/poll.types'


export default function Analytics() {
    const { pollId } = useParams({ from: '/_app/_authenticated/analytics/$pollId' })
    const navigate = useNavigate()
    const queryClient = useQueryClient()

    const [copied, setCopied] = useState<boolean>(false)
    const [isLiveConnected, setIsLiveConnected] = useState<boolean>(() => socket.connected)

    const {
        data: analytics,
        isPending: loading,
        error: queryError,
        refetch,
    } = useQuery({
        queryKey: ['poll-analytics', pollId],
        queryFn: async () => {
            const res = await getPollAnalytics(pollId)
            const data: AnalyticsData = res?.data?.analytics || res?.analytics || res
            return data
        },
        enabled: Boolean(pollId),
    })

    const error = queryError
        ? ((queryError as AxiosError<{ message?: string }>)?.response?.data?.message || queryError.message || 'Failed to load poll analytics')
        : null

    useEffect(() => {
        if (!pollId) return

        // Helper to join room with acknowledgement confirmation
        const joinRoom = () => {
            socket.emit('join_poll_analytics', { pollId }, (response?: { success: boolean; message: string }) => {
                if (response?.success) {
                    setIsLiveConnected(true)
                }
            })
        }

        const handleConnect = () => {
            setIsLiveConnected(true)
            // Re-join the analytics room on initial connect and every reconnect
            joinRoom()
        }

        const handleDisconnect = () => {
            setIsLiveConnected(false)
        }

        const handleConnectError = async (err: Error) => {
            setIsLiveConnected(false)
            console.error('Socket connection error:', err.message)

            // If handshake failed due to expired/missing token, refresh token in background.
            // Do NOT call socket.connect() here to prevent reconnection storms.
            // Socket.io client's built-in reconnection will automatically retry with the renewed token.
            if (err.message?.includes('Unauthorized') || err.message?.includes('expired') || err.message?.includes('token')) {
                try {
                    await refreshAuthToken()
                } catch {
                    // Refresh token invalid or expired; refreshAuthToken automatically logs user out
                }
            }
        }

        socket.on('connect', handleConnect)
        socket.on('disconnect', handleDisconnect)
        socket.on('connect_error', handleConnectError)

        if (socket.connected) {
            joinRoom()
        } else {
            socket.connect()
        }

        interface AnalyticsUpdateEvent {
            pollId?: string
            totalResponsesIncrement?: number
            totalResponseIncrement?: number
            answers?: Array<{
                questionId: string
                optionId?: string | null
            }>
            timestamp?: string
        }

        const handleAnalyticsUpdate = (data: AnalyticsUpdateEvent) => {
            queryClient.setQueryData<AnalyticsData>(['poll-analytics', pollId], (prev) => {
                if (!prev) return prev

                // Tally increments for options from answers in this vote
                const optionVoteIncrements = new Map<string, number>()
                data.answers?.forEach((ans) => {
                    if (ans.optionId) {
                        optionVoteIncrements.set(
                            ans.optionId,
                            (optionVoteIncrements.get(ans.optionId) || 0) + 1
                        )
                    }
                })

                const newTotalResponses = (prev.totalResponses || 0) + (data.totalResponsesIncrement || 1)

                return {
                    ...prev,
                    totalResponses: newTotalResponses,
                    questions: prev.questions.map((question) => {
                        const updatedOptions = question.options.map((option) => {
                            const increment = optionVoteIncrements.get(option.id) || 0
                            const newCount = (option.votesCount || option.votes || 0) + increment
                            return {
                                ...option,
                                votes: newCount,
                                votesCount: newCount,
                            }
                        })

                        const questionTotalVotes = updatedOptions.reduce(
                            (sum, opt) => sum + (opt.votesCount || opt.votes || 0),
                            0
                        )

                        return {
                            ...question,
                            totalVotes: questionTotalVotes,
                            options: updatedOptions.map((opt) => ({
                                ...opt,
                                percentage:
                                    questionTotalVotes > 0
                                        ? Number((((opt.votesCount || opt.votes || 0) / questionTotalVotes) * 100).toFixed(1))
                                        : 0,
                            })),
                        }
                    }),
                }
            })
        }

        socket.on('poll:analytics_update', handleAnalyticsUpdate)

        return () => {
            socket.off('connect', handleConnect)
            socket.off('disconnect', handleDisconnect)
            socket.off('connect_error', handleConnectError)
            socket.off('poll:analytics_update', handleAnalyticsUpdate)
            socket.emit('leave_poll_analytics', { pollId })
        }
    }, [pollId, queryClient])

    const handleCopyVotingLink = () => {
        const publicUrl = `${window.location.origin}/polls/${pollId}`
        navigator.clipboard.writeText(publicUrl)
        setCopied(true)
        setTimeout(() => setCopied(false), 2000)
    }

    // ── 1. Loading State ──────────────────────────────────────
    if (loading) {
        return (
            <div className="poll-page-container">
                <div className="poll-loading-box">
                    <div className="poll-spinner" />
                    <p>Loading real-time analytics...</p>
                </div>
            </div>
        )
    }

    // ── 2. Error State ────────────────────────────────────────
    if (error || !analytics) {
        return (
            <div className="poll-page-container">
                <div className="poll-error-box">
                    <h3>Unable to Load Analytics</h3>
                    <p>{error || 'Poll not found or unauthorized'}</p>
                    <div style={{ display: 'flex', gap: '10px', justifyContent: 'center', marginTop: '14px' }}>
                        <button className="poll-retry-btn" onClick={() => refetch()}>
                            Try Again
                        </button>
                        <button
                            className="poll-retry-btn"
                            style={{ background: '#f1f5f9', color: '#475569' }}
                            onClick={() => navigate({ to: '/dashboard' })}
                        >
                            Back to Dashboard
                        </button>
                    </div>
                </div>
            </div>
        )
    }

    const isExpired = Boolean(analytics.isExpired || (analytics.expiresAt && new Date() >= new Date(analytics.expiresAt)))
    const totalResponses = analytics.totalResponses ?? 0

    // ── 3. Main Analytics Dashboard ───────────────────────────
    return (
        <div className="poll-page-container">
            {/* Top Navigation Bar */}
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
                <Link
                    to="/dashboard"
                    style={{
                        display: 'inline-flex',
                        alignItems: 'center',
                        gap: '6px',
                        fontSize: '13px',
                        fontWeight: 600,
                        color: '#475569',
                        textDecoration: 'none',
                        padding: '6px 12px',
                        background: '#ffffff',
                        border: '1px solid #e2e8f0',
                        borderRadius: '8px',
                        transition: 'all 0.15s ease',
                    }}
                >
                    <ArrowLeft size={14} strokeWidth={2.2} aria-hidden="true" />
                    Dashboard
                </Link>

                <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                    <span
                        style={{
                            display: 'inline-flex',
                            alignItems: 'center',
                            gap: '6px',
                            fontSize: '12px',
                            fontWeight: 600,
                            color: isLiveConnected ? '#16a34a' : '#d97706',
                            background: isLiveConnected ? '#f0fdf4' : '#fffbeb',
                            border: `1px solid ${isLiveConnected ? '#bbf7d0' : '#fef3c7'}`,
                            padding: '4px 10px',
                            borderRadius: '9999px',
                        }}
                    >
                        <span
                            style={{
                                width: '7px',
                                height: '7px',
                                borderRadius: '50%',
                                background: isLiveConnected ? '#16a34a' : '#d97706',
                                animation: isLiveConnected ? 'pulse 2s infinite' : 'none',
                            }}
                        />
                        {isLiveConnected ? 'Live Updates Active' : 'Connecting WebSocket...'}
                    </span>
                </div>
            </div>

            {/* Poll Header Card */}
            <div className="poll-header-card">
                <div className="poll-badges-row">
                    <span className="poll-badge badge-creator">
                        <Crown size={13} strokeWidth={2.2} aria-hidden="true" /> Creator Analytics
                    </span>
                    {!analytics.isPublished && (
                        <span className="poll-badge badge-mode">
                            <FileEdit size={13} strokeWidth={2.2} aria-hidden="true" /> Draft
                        </span>
                    )}
                    {isExpired ? (
                        <span className="poll-badge badge-expired">
                            <span className="badge-dot" /> Closed
                        </span>
                    ) : (
                        <span className="poll-badge badge-active">
                            <span className="badge-dot" /> Live Poll
                        </span>
                    )}
                    <span className="poll-badge badge-mode">
                        {analytics.responseMode === 'AUTHENTICATED' ? (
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
                        {analytics.type === 'QUIZ' ? (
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

                <h1 className="poll-header-title">{analytics.title}</h1>

                <div className="poll-meta-row">
                    <div className="poll-meta-left">
                        <span className="poll-meta-item">
                            <strong>Total Responses:</strong> {totalResponses}
                        </span>
                        <span className="poll-meta-item">
                            <strong>Questions:</strong> {analytics.questions.length}
                        </span>
                        {analytics.expiresAt && (
                            <span className="poll-meta-item">
                                <strong>{isExpired ? 'Ended on:' : 'Expires:'}</strong>{' '}
                                {new Date(analytics.expiresAt).toLocaleDateString(undefined, {
                                    month: 'short',
                                    day: 'numeric',
                                    year: 'numeric',
                                })}
                            </span>
                        )}
                    </div>

                    {analytics.isPublished && (
                        <button
                            type="button"
                            className={`poll-share-btn ${copied ? 'copied' : ''}`}
                            onClick={handleCopyVotingLink}
                            title="Copy public voter link"
                        >
                            {copied ? (
                                <>
                                    <Check size={15} strokeWidth={2.5} aria-hidden="true" />
                                    Voting Link Copied!
                                </>
                            ) : (
                                <>
                                    <Copy size={15} strokeWidth={2} aria-hidden="true" />
                                    Copy Voting Link
                                </>
                            )}
                        </button>
                    )}
                </div>
            </div>

            {/* Creator Overview Banner */}
            <div className="poll-notice-banner banner-creator">
                <Zap size={16} strokeWidth={2.2} className="banner-icon" aria-hidden="true" />
                <div>
                    <strong>Real-Time Analytics Dashboard:</strong>{' '}
                    {analytics.isPublished
                        ? 'Incoming votes are received and displayed live via WebSockets without refreshing. Share the public voting link to collect more responses.'
                        : 'This poll is currently a draft. Publish it from your Dashboard before sharing the voting link.'}
                </div>
            </div>

            {/* Question Breakdown */}
            <PollResultsBreakdown
                questions={analytics.questions}
                title="Question Breakdown"
            />
        </div>
    )
}