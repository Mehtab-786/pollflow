import prisma from "../../common/config/db.config.js";
import ApiError from "../../common/utils/APIError.utils.js";
import { syncPollExpiry, syncPollsExpiry } from "../../common/utils/pollExpiry.utils.js";
import type { CreatePollInput } from "./poll.types.js";
import type { Prisma } from "../../generated/prisma/client.js";
import type {
    ResponseMode,
    PollType,
    QuestionType,
    SelectionMode,
} from "../../generated/prisma/enums.js";

const createPoll = async ({
    creatorId,
    title,
    responseMode = "ANONYMOUS",
    expiresAt,
    type = "POLL",
    questions,
}: CreatePollInput) => {
    const questionsToCreate: Prisma.QuestionCreateWithoutPollInput[] = questions.map(
            (q, index) => {
                const questionText = (q.question || q.text)!.trim();
                const questionType: QuestionType =
                    q.type?.toUpperCase() === "TEXT"
                        ? "TEXT"
                        : "MULTIPLE_CHOICE";
                const selectionMode: SelectionMode =
                    q.selectionMode?.toUpperCase() === "MULTIPLE"
                        ? "MULTIPLE"
                        : "SINGLE";

                const questionItem: Prisma.QuestionCreateWithoutPollInput = {
                    question: questionText,
                    position: index + 1,
                    isRequired: q.isRequired ?? false,
                    type: questionType,
                    selectionMode: selectionMode,
                };

                if (questionType === "MULTIPLE_CHOICE" && q.options && q.options.length > 0) {
                    questionItem.options = {
                        create: q.options.map((opt) => ({
                            text: (typeof opt === "string" ? opt : opt.text).trim(),
                        })),
                    };
                }

                return questionItem;
            }
        );

        const poll = await prisma.poll.create({
            data: {
                title,
                creatorId,
                responseMode: (responseMode === "AUTHENTICATED"
                    ? "AUTHENTICATED"
                    : "ANONYMOUS") as ResponseMode,
                expiresAt: expiresAt ? new Date(expiresAt) : null,
                isPublished: false,
                isExpired: false,
                type: (type === "QUIZ" ? "QUIZ" : "POLL") as PollType,
                questions: {
                    create: questionsToCreate,
                },
            },
            include: {
                questions: {
                    include: {
                        options: {
                            select: { id: true, text: true },
                        },
                    },
                    orderBy: { position: "asc" },
                },
            },
        });

        return {
            id: poll.id,
            title: poll.title,
            responseMode: poll.responseMode,
            expiresAt: poll.expiresAt,
            isPublished: poll.isPublished,
            isExpired: poll.isExpired,
            type: poll.type,
            questions: poll.questions.map((q) => ({
                id: q.id,
                question: q.question,
                text: q.question,
                position: q.position,
                isRequired: q.isRequired,
                type: q.type,
                selectionMode: q.selectionMode,
                options: q.options,
            })),
        };
};

const getPublishedPolls = async () => {
    // Query published polls for list/card view (lightweight summary)
    const polls = await prisma.poll.findMany({
        where: {
            isPublished: true,
        },
        orderBy: { createdAt: "desc" },
        select: {
            id: true,
            title: true,
            type: true,
            createdAt: true,
            expiresAt: true,
            isPublished: true,
            isExpired: true,
            creator: {
                select: {
                    id: true,
                    username: true,
                },
            },
            _count: {
                select: {
                    questions: true,
                    responses: true,
                },
            },
        },
    });

    return syncPollsExpiry(polls);
};

const getMyPolls = async (userId: string) => {
    const polls = await prisma.poll.findMany({
        where: {
            creatorId: userId,
        },
        orderBy: {
            createdAt: "desc",
        },
        select: {
            id: true,
            title: true,
            type: true,
            expiresAt: true,
            isPublished: true,
            isExpired: true,
            createdAt: true,
        },
    });

    return syncPollsExpiry(polls);
};

const countVotesByOptionIds = async (
    optionIds: string[]
): Promise<Map<string, number>> => {
    const counts = new Map<string, number>();
    if (optionIds.length === 0) return counts;

    const grouped = await prisma.responseAnswer.groupBy({
        by: ["optionId"],
        where: { optionId: { in: optionIds } },
        _count: { _all: true },
    });

    for (const row of grouped) {
        if (row.optionId) {
            counts.set(row.optionId, row._count._all);
        }
    }

    return counts;
};

const getPollById = async (pollId: string) => {
    if (!pollId) {
        throw new ApiError(400, "Poll ID is required");
    }

    const poll = await prisma.poll.findUnique({
        where: { id: pollId },
        select: {
            id: true,
            title: true,
            type: true,
            responseMode: true,
            expiresAt: true,
            isPublished: true,
            isExpired: true,
            createdAt: true,
            creator: {
                select: {
                    id: true,
                    username: true,
                },
            },
            questions: {
                orderBy: { position: "asc" },
                select: {
                    id: true,
                    question: true,
                    position: true,
                    isRequired: true,
                    type: true,
                    selectionMode: true,
                    options: {
                        select: {
                            id: true,
                            text: true,
                        },
                    },
                },
            },
        },
    });

    if (!poll) {
        throw new ApiError(404, "Poll not found");
    }

    // 1. Draft polls are never accessible on the public poll endpoint
    if (!poll.isPublished) {
        throw new ApiError(403, "This poll has not been published yet");
    }

    const isExpired = await syncPollExpiry(poll);

    // 2. If published and active -> return questions & options immediately without counting votes
    if (!isExpired) {
        return {
            id: poll.id,
            title: poll.title,
            type: poll.type,
            responseMode: poll.responseMode,
            expiresAt: poll.expiresAt,
            isPublished: true,
            isExpired: false,
            createdAt: poll.createdAt,
            creator: poll.creator,
            questions: poll.questions.map((q) => ({
                id: q.id,
                question: q.question,
                position: q.position,
                isRequired: q.isRequired,
                type: q.type,
                selectionMode: q.selectionMode,
                options: q.options.map((opt) => ({
                    id: opt.id,
                    text: opt.text,
                })),
            })),
        };
    }

    // 3. If published and expired -> aggregate results in parallel using indexed columns
    const optionIds = poll.questions.flatMap((q) => q.options.map((opt) => opt.id));
    const [totalResponses, optionVotes] = await Promise.all([
        prisma.response.count({ where: { pollId } }),
        countVotesByOptionIds(optionIds),
    ]);

    return {
        id: poll.id,
        title: poll.title,
        type: poll.type,
        responseMode: poll.responseMode,
        expiresAt: poll.expiresAt,
        isPublished: true,
        isExpired: true,
        createdAt: poll.createdAt,
        creator: poll.creator,
        totalResponses,
        questions: poll.questions.map((q) => ({
            id: q.id,
            question: q.question,
            position: q.position,
            isRequired: q.isRequired,
            type: q.type,
            selectionMode: q.selectionMode,
            options: q.options.map((opt) => ({
                id: opt.id,
                text: opt.text,
                votesCount: optionVotes.get(opt.id) ?? 0,
            })),
        })),
    };
};

const publishPoll = async ({
    pollId,
    userId,
}: {
    pollId: string;
    userId: string;
}) => {
    if (!pollId) {
        throw new ApiError(400, "Poll ID is required");
    }

    if (!userId) {
        throw new ApiError(401, "User ID is required");
    }

    // 1. Atomic single round-trip publish for creator-owned, active, unpublished polls
    const now = new Date();
    const published = await prisma.poll.updateMany({
        where: {
            id: pollId,
            creatorId: userId,
            isPublished: false,
            isExpired: false,
            OR: [{ expiresAt: null }, { expiresAt: { gt: now } }],
        },
        data: { isPublished: true },
    });

    if (published.count > 0) {
        return {
            id: pollId,
            isPublished: true,
            isExpired: false,
        };
    }

    // 2. Fallback lookup only when publish preconditions were not met
    const poll = await prisma.poll.findUnique({
        where: { id: pollId },
        select: {
            id: true,
            creatorId: true,
            isPublished: true,
            isExpired: true,
            expiresAt: true,
        },
    });

    if (!poll) {
        throw new ApiError(404, "Poll not found");
    }

    if (poll.creatorId !== userId) {
        throw new ApiError(403, "You are not authorized to publish this poll");
    }

    const isExpired = await syncPollExpiry(poll);
    if (isExpired) {
        throw new ApiError(400, "Cannot publish an expired poll");
    }

    throw new ApiError(400, "Poll is already published");
};

const getPollAnalytics = async ({
    pollId,
    userId,
}: {
    pollId: string;
    userId: string;
}) => {
    if (!pollId) {
        throw new ApiError(400, "Poll ID is required");
    }

    if (!userId) {
        throw new ApiError(401, "User ID is required");
    }

    // 1. Fetch poll structure without nested _count subqueries
    const poll = await prisma.poll.findUnique({
        where: { id: pollId },
        select: {
            id: true,
            title: true,
            type: true,
            responseMode: true,
            expiresAt: true,
            isPublished: true,
            isExpired: true,
            createdAt: true,
            creatorId: true,
            creator: {
                select: {
                    id: true,
                    username: true,
                },
            },
            questions: {
                orderBy: { position: "asc" },
                select: {
                    id: true,
                    question: true,
                    position: true,
                    isRequired: true,
                    type: true,
                    selectionMode: true,
                    options: {
                        select: {
                            id: true,
                            text: true,
                        },
                    },
                },
            },
        },
    });

    if (!poll) {
        throw new ApiError(404, "Poll not found");
    }

    if (poll.creatorId !== userId) {
        throw new ApiError(403, "You are not authorized to view this poll's analytics");
    }

    const questionIds = poll.questions.map((q) => q.id);
    const optionIds = poll.questions.flatMap((q) => q.options.map((opt) => opt.id));

    // 2. Fetch expiry sync, response count, and grouped answer tallies in parallel
    const [isExpired, totalResponses, optionVotes, questionAnswerGroups] = await Promise.all([
        syncPollExpiry(poll),
        prisma.response.count({ where: { pollId } }),
        countVotesByOptionIds(optionIds),
        questionIds.length > 0
            ? prisma.responseAnswer.groupBy({
                  by: ["questionId"],
                  where: { questionId: { in: questionIds } },
                  _count: { _all: true },
              })
            : Promise.resolve([]),
    ]);

    const questionAnswersMap = new Map<string, number>(
        questionAnswerGroups.map((row) => [row.questionId, row._count._all])
    );

    const questions = poll.questions.map((q) => {
        const totalQuestionVotes = q.options.reduce(
            (sum, opt) => sum + (optionVotes.get(opt.id) ?? 0),
            0
        );

        return {
            id: q.id,
            question: q.question,
            position: q.position,
            isRequired: q.isRequired,
            type: q.type,
            selectionMode: q.selectionMode,
            totalVotes: totalQuestionVotes,
            totalAnswers: questionAnswersMap.get(q.id) ?? 0,
            options: q.options.map((opt) => {
                const votesCount = optionVotes.get(opt.id) ?? 0;
                const percentage =
                    totalQuestionVotes > 0
                        ? Number(((votesCount / totalQuestionVotes) * 100).toFixed(1))
                        : 0;

                return {
                    id: opt.id,
                    text: opt.text,
                    votes: votesCount,
                    votesCount,
                    percentage,
                };
            }),
        };
    });

    return {
        id: poll.id,
        title: poll.title,
        type: poll.type,
        responseMode: poll.responseMode,
        expiresAt: poll.expiresAt,
        isPublished: poll.isPublished,
        isExpired,
        createdAt: poll.createdAt,
        creator: poll.creator,
        totalResponses,
        questions,
    };
};
export { createPoll, getPublishedPolls, getMyPolls, getPollById, publishPoll, getPollAnalytics };

