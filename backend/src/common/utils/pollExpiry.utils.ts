import prisma from "../config/db.config.js";

export interface PollExpiryState {
    id: string;
    isExpired: boolean;
    expiresAt: Date | null;
}

/**
 * Returns true if the poll is already flagged expired or its expiresAt timestamp has passed.
 */
export const isPollExpired = (poll: Pick<PollExpiryState, "isExpired" | "expiresAt">): boolean => {
    if (poll.isExpired) return true;
    return Boolean(poll.expiresAt && new Date() >= new Date(poll.expiresAt));
};

/**
 * Lazily persists isExpired = true in PostgreSQL when a poll's expiresAt has passed.
 * Performs zero DB writes when the poll is still active or already synced.
 */
export const syncPollExpiry = async (poll: PollExpiryState): Promise<boolean> => {
    const expired = isPollExpired(poll);
    if (expired && !poll.isExpired) {
        await prisma.poll.updateMany({
            where: { id: poll.id, isExpired: false },
            data: { isExpired: true },
        });
    }
    return expired;
};

/**
 * Batch-syncs any newly expired polls from a list without extra DB writes if none transitioned.
 */
export const syncPollsExpiry = async <T extends PollExpiryState>(polls: T[]): Promise<T[]> => {
    const now = new Date();
    const newlyExpiredIds: string[] = [];

    const normalized = polls.map((poll) => {
        const expired = poll.isExpired || Boolean(poll.expiresAt && now >= new Date(poll.expiresAt));
        if (expired && !poll.isExpired) {
            newlyExpiredIds.push(poll.id);
        }
        return expired === poll.isExpired ? poll : { ...poll, isExpired: true };
    });

    if (newlyExpiredIds.length > 0) {
        await prisma.poll.updateMany({
            where: { id: { in: newlyExpiredIds }, isExpired: false },
            data: { isExpired: true },
        });
    }

    return normalized;
};
