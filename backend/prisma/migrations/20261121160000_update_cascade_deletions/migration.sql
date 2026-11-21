-- DropForeignKey
ALTER TABLE "Response" DROP CONSTRAINT IF EXISTS "Response_respondentId_fkey";

-- DropForeignKey
ALTER TABLE "ResponseAnswer" DROP CONSTRAINT IF EXISTS "ResponseAnswer_questionId_fkey";

-- DropForeignKey
ALTER TABLE "ResponseAnswer" DROP CONSTRAINT IF EXISTS "ResponseAnswer_optionId_fkey";

-- AddForeignKey
ALTER TABLE "Response" ADD CONSTRAINT "Response_respondentId_fkey" FOREIGN KEY ("respondentId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ResponseAnswer" ADD CONSTRAINT "ResponseAnswer_questionId_fkey" FOREIGN KEY ("questionId") REFERENCES "Question"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ResponseAnswer" ADD CONSTRAINT "ResponseAnswer_optionId_fkey" FOREIGN KEY ("optionId") REFERENCES "Option"("id") ON DELETE CASCADE ON UPDATE CASCADE;
