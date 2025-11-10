/*
  Warnings:

  - A unique constraint covering the columns `[userId,type,url]` on the table `contributions` will be added. If there are existing duplicate values, this will fail.
  - A unique constraint covering the columns `[userId,githubId]` on the table `repos` will be added. If there are existing duplicate values, this will fail.
  - A unique constraint covering the columns `[userId,fullName]` on the table `repos` will be added. If there are existing duplicate values, this will fail.

*/
-- DropIndex
DROP INDEX "contributions_type_url_key";

-- DropIndex
DROP INDEX "repos_fullName_key";

-- DropIndex
DROP INDEX "repos_githubId_key";

-- CreateIndex
CREATE UNIQUE INDEX "contributions_userId_type_url_key" ON "contributions"("userId", "type", "url");

-- CreateIndex
CREATE UNIQUE INDEX "repos_userId_githubId_key" ON "repos"("userId", "githubId");

-- CreateIndex
CREATE UNIQUE INDEX "repos_userId_fullName_key" ON "repos"("userId", "fullName");
