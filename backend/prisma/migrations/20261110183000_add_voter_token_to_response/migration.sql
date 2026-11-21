-- AlterTable
ALTER TABLE "Response" ADD COLUMN "voterToken" TEXT;

-- CreateIndex
CREATE INDEX "Response_voterToken_idx" ON "Response"("voterToken");

-- CreateIndex
CREATE UNIQUE INDEX "Response_pollId_voterToken_key" ON "Response"("pollId", "voterToken");
