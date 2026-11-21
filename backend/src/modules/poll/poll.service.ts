import prisma from "../../common/config/db.config.js";
import ApiError from "../../common/utils/APIError.utils.js";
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

    return polls;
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
            createdAt: true,
        },
    });

    return polls;
};

const getPollById = async (pollId: string, userId?: string | null) => {
    if (!pollId) {
        throw new ApiError(400, "Poll ID is required");
    }

        const poll = await prisma.poll.findUnique({
            where: { id: pollId },
            include: {
                creator: {
                    select: {
                        id: true,
                        username: true,
                    },
                },
                questions: {
                    orderBy: { position: "asc" },
                    include: {
                        options: {
                            select: {
                                id: true,
                                text: true,
                                _count: {
                                    select: { answers: true },
                                },
                            },
                        },
                    },
                },
                _count: {
                    select: { responses: true },
                },
            },
        });

        if (!poll) {
            throw new ApiError(404, "Poll not found");
        }

        const isExpired = Boolean(poll.expiresAt && new Date() > new Date(poll.expiresAt));
        const isCreator = Boolean(userId && poll.creatorId === userId);

        // 1. If user is the creator: no more checking, return full details
        if (isCreator) {
            return {
                id: poll.id,
                title: poll.title,
                type: poll.type,
                responseMode: poll.responseMode,
                expiresAt: poll.expiresAt,
                isPublished: poll.isPublished,
                isExpired,
                isCreator: true,
                createdAt: poll.createdAt,
                creator: poll.creator,
                totalResponses: poll._count.responses,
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
                        votesCount: opt._count.answers,
                    })),
                })),
            };
        }

        // 2. If expired and not published & user is not creator -> Reject / Not available
        if (isExpired && !poll.isPublished) {
            throw new ApiError(400, "Poll is not available");
        }

        // 3. If expired and published -> return results only (userId doesn't matter)
        if (isExpired && poll.isPublished) {
            return {
                id: poll.id,
                title: poll.title,
                type: poll.type,
                responseMode: poll.responseMode,
                expiresAt: poll.expiresAt,
                isPublished: true,
                isExpired: true,
                isCreator: false,
                createdAt: poll.createdAt,
                creator: poll.creator,
                totalResponses: poll._count.responses,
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
                        votesCount: opt._count.answers,
                    })),
                })),
            };
        }

        // 4. If not expired (published or unpublished direct-link) & not creator -> return questions & options only
        return {
            id: poll.id,
            title: poll.title,
            type: poll.type,
            responseMode: poll.responseMode,
            expiresAt: poll.expiresAt,
            isPublished: poll.isPublished,
            isExpired: false,
            isCreator: false,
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

    // 1. Verify user exists
    const user = await prisma.user.findUnique({
        where: { id: userId },
        select: { id: true },
    });

    if (!user) {
        throw new ApiError(404, "User not found");
    }

    // 2. Verify poll exists
    const poll = await prisma.poll.findUnique({
        where: { id: pollId },
    });

    if (!poll) {
        throw new ApiError(404, "Poll not found");
    }

    // 3. Verify user is the creator
    if (poll.creatorId !== userId) {
        throw new ApiError(403, "You are not authorized to publish this poll");
    }

    // 4. Verify poll is expired
    const isExpired = Boolean(poll.expiresAt && new Date() > new Date(poll.expiresAt));
    if (!isExpired) {
        throw new ApiError(400, "Cannot publish poll before it has expired");
    }

    // 5. Check if already published
    if (poll.isPublished) {
        throw new ApiError(400, "Poll is already published");
    }

    // 6. Update isPublished to true
    const updatedPoll = await prisma.poll.update({
        where: { id: pollId },
        data: { isPublished: true },
        select: {
            id: true,
        },
    });

    return updatedPoll;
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

    // Single query fetch with creator details, counts, and questions
    const poll = await prisma.poll.findUnique({
        where: { id: pollId },
        include: {
            creator: {
                select: {
                    id: true,
                    username: true,
                },
            },
            _count: {
                select: { responses: true }, // Total poll submissions
            },
            questions: {
                orderBy: { position: "asc" },
                include: {
                    _count: {
                        select: { answers: true }, // Total answers for question
                    },
                    options: {
                        select: {
                            id: true,
                            text: true,
                            _count: {
                                select: { answers: true }, // Votes for option
                            },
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

    const totalResponses = poll._count.responses;

    const questions = poll.questions.map((q) => {
        const totalQuestionVotes = q.options.reduce(
            (sum, opt) => sum + opt._count.answers,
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
            totalAnswers: q._count.answers,
            options: q.options.map((opt) => {
                const votesCount = opt._count.answers;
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
        createdAt: poll.createdAt,
        creator: poll.creator,
        totalResponses,
        questions,
    };
};
export { createPoll, getPublishedPolls, getMyPolls, getPollById, publishPoll, getPollAnalytics };

