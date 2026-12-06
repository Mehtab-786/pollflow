import { useState } from "react"
import { useNavigate } from "@tanstack/react-router"
import { useQueryClient } from "@tanstack/react-query"
import type { AxiosError } from "axios"
import { Calendar, Check, Send, Share2 } from "lucide-react"
import { getPollAnalytics, publishPoll } from "../services/poll.service"
import { toast } from "sonner"
import type { AnalyticsData, PollCardProps } from "../types/poll.types"
import { copyToClipboard } from "../utils/clipboard"


export default function PollCard({ poll }: PollCardProps) {
    const navigate = useNavigate()
    const queryClient = useQueryClient()
    const [isCopied, setIsCopied] = useState(false)
    const [isPublishing, setIsPublishing] = useState(false)
    const [publishedLocally, setPublishedLocally] = useState(false)

    const isPublished = poll.isPublished || publishedLocally

    const isExpired = Boolean(poll.isExpired || (poll.expiresAt && new Date() >= new Date(poll.expiresAt)))
    const canPublish = !isPublished && !isExpired
    const formattedDate = new Date(poll.createdAt).toLocaleDateString('en-US', {
        month: 'short',
        day: 'numeric',
        year: 'numeric'
    })

    const handlePublish = async () => {
        try {
            setIsPublishing(true)
            await publishPoll(poll.id)
            setPublishedLocally(true)
            queryClient.invalidateQueries({ queryKey: ['my-polls'] })
            queryClient.invalidateQueries({ queryKey: ['published-polls'] })
        } catch (err) {
            console.error("Failed to publish poll:", err)
            const axiosErr = err as AxiosError<{ message?: string }>
            toast.error(axiosErr?.response?.data?.message || axiosErr?.message || "Failed to publish poll")
        } finally {
            setIsPublishing(false)
        }
    }

    const handleCopyShareUrl = async () => {
        const url = `${window.location.origin}/polls/${poll.id}`
        const success = await copyToClipboard(url)
        if (success) {
            setIsCopied(true)
            setTimeout(() => {
                setIsCopied(false)
            }, 2000)
        }
    }

    const handlePrefetchAnalytics = () => {
        queryClient.prefetchQuery({
            queryKey: ['poll-analytics', poll.id],
            queryFn: async () => {
                const res = await getPollAnalytics(poll.id)
                const data: AnalyticsData = res?.data?.analytics || res?.analytics || res
                return data
            },
        })
    }

    return (
        <div className="poll-card">
            {/* Top Row: Title (Left) & Status (Right: Expired or Ongoing) */}
            <div className="poll-card-header">
                <h3 className="poll-card-title" title={poll.title}>
                    {poll.title}
                </h3>
                {isExpired ? (
                    <span className="status-badge status-expired">
                        Expired
                    </span>
                ) : isPublished ? (
                    <span className="status-badge status-ongoing">
                        <span className="status-dot" />
                        Published
                    </span>
                ) : (
                    <span className="badge-draft">
                        Draft
                    </span>
                )}
            </div>

            {/* Bottom Row: Created at (Left), Type (Center), Publish (Right) */}
            <div className="poll-card-footer">
                {/* Left: Created at */}
                <div className="poll-created-at" title={`Created on ${formattedDate}`}>
                    <Calendar size={14} strokeWidth={2} aria-hidden="true" />
                    <span>{formattedDate}</span>
                </div>

                {/* Center: Type */}
                <div className="poll-type-badge">
                    {poll.type}
                </div>

                {/* Right: Publish action or published status */}
                <div className="poll-card-action">
                    <button
                        type="button"
                        className="btn-analytics-card"
                        onMouseEnter={handlePrefetchAnalytics}
                        onFocus={handlePrefetchAnalytics}
                        onClick={() => {
                            navigate({
                                to: '/analytics/$pollId',
                                params: { pollId: poll.id },
                            })
                        }}
                    >
                        {isExpired ? 'View result' : 'Analytics'}
                    </button>

                    {canPublish ? (
                        <button
                            type="button"
                            className="btn-publish-card"
                            disabled={isPublishing}
                            onClick={handlePublish}
                        >
                            <Send size={13} strokeWidth={2.2} aria-hidden="true" />
                            {isPublishing ? 'Publishing...' : 'Publish'}
                        </button>
                    ) : isPublished ? (
                        <button
                            type="button"
                            className={`btn-share-card ${isCopied ? 'copied' : ''}`}
                            title={isCopied ? "Copied to clipboard!" : isExpired ? "Share poll results" : "Share poll"}
                            onClick={handleCopyShareUrl}
                        >
                            {isCopied ? (
                                <>
                                    <Check size={13} strokeWidth={2.2} aria-hidden="true" />
                                    Copied!
                                </>
                            ) : (
                                <>
                                    <Share2 size={13} strokeWidth={2.2} aria-hidden="true" />
                                    Share
                                </>
                            )}
                        </button>
                    ) : (
                        <span className="badge-draft" title="Expired drafts cannot be published">
                            Expired Draft
                        </span>
                    )}
                </div>
            </div>
        </div>
    )
}
