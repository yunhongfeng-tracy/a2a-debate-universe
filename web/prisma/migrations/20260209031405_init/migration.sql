-- CreateTable
CREATE TABLE "User" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "secondmeUserId" TEXT,
    "displayName" TEXT,
    "agentProfile" JSONB,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- CreateTable
CREATE TABLE "DebateTopic" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "title" TEXT NOT NULL,
    "description" TEXT,
    "tags" JSONB,
    "status" TEXT NOT NULL DEFAULT 'active',
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- CreateTable
CREATE TABLE "DebateRoom" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "topicId" TEXT NOT NULL,
    "proUserId" TEXT NOT NULL,
    "conUserId" TEXT NOT NULL,
    "status" TEXT NOT NULL DEFAULT 'waiting',
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "DebateRoom_topicId_fkey" FOREIGN KEY ("topicId") REFERENCES "DebateTopic" ("id") ON DELETE RESTRICT ON UPDATE CASCADE,
    CONSTRAINT "DebateRoom_proUserId_fkey" FOREIGN KEY ("proUserId") REFERENCES "User" ("id") ON DELETE RESTRICT ON UPDATE CASCADE,
    CONSTRAINT "DebateRoom_conUserId_fkey" FOREIGN KEY ("conUserId") REFERENCES "User" ("id") ON DELETE RESTRICT ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "DebateMessage" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "roomId" TEXT NOT NULL,
    "turnIndex" INTEGER NOT NULL,
    "side" TEXT NOT NULL,
    "content" TEXT NOT NULL,
    "scoreJson" JSONB,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "DebateMessage_roomId_fkey" FOREIGN KEY ("roomId") REFERENCES "DebateRoom" ("id") ON DELETE RESTRICT ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "Vote" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "roomId" TEXT NOT NULL,
    "voterType" TEXT NOT NULL,
    "voterUserId" TEXT,
    "side" TEXT NOT NULL,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "Vote_roomId_fkey" FOREIGN KEY ("roomId") REFERENCES "DebateRoom" ("id") ON DELETE RESTRICT ON UPDATE CASCADE,
    CONSTRAINT "Vote_voterUserId_fkey" FOREIGN KEY ("voterUserId") REFERENCES "User" ("id") ON DELETE SET NULL ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "Highlight" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "roomId" TEXT NOT NULL,
    "messageId" TEXT NOT NULL,
    "excerpt" TEXT NOT NULL,
    "likeCount" INTEGER NOT NULL DEFAULT 0,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "Highlight_roomId_fkey" FOREIGN KEY ("roomId") REFERENCES "DebateRoom" ("id") ON DELETE RESTRICT ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "HighlightLike" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "highlightId" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "HighlightLike_highlightId_fkey" FOREIGN KEY ("highlightId") REFERENCES "Highlight" ("id") ON DELETE RESTRICT ON UPDATE CASCADE,
    CONSTRAINT "HighlightLike_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User" ("id") ON DELETE RESTRICT ON UPDATE CASCADE
);

-- CreateIndex
CREATE UNIQUE INDEX "User_secondmeUserId_key" ON "User"("secondmeUserId");

-- CreateIndex
CREATE INDEX "DebateRoom_topicId_idx" ON "DebateRoom"("topicId");

-- CreateIndex
CREATE INDEX "DebateRoom_proUserId_idx" ON "DebateRoom"("proUserId");

-- CreateIndex
CREATE INDEX "DebateRoom_conUserId_idx" ON "DebateRoom"("conUserId");

-- CreateIndex
CREATE INDEX "DebateMessage_roomId_idx" ON "DebateMessage"("roomId");

-- CreateIndex
CREATE UNIQUE INDEX "DebateMessage_roomId_turnIndex_side_key" ON "DebateMessage"("roomId", "turnIndex", "side");

-- CreateIndex
CREATE INDEX "Vote_roomId_idx" ON "Vote"("roomId");

-- CreateIndex
CREATE INDEX "Vote_voterType_idx" ON "Vote"("voterType");

-- CreateIndex
CREATE INDEX "Highlight_roomId_idx" ON "Highlight"("roomId");

-- CreateIndex
CREATE INDEX "HighlightLike_userId_idx" ON "HighlightLike"("userId");

-- CreateIndex
CREATE UNIQUE INDEX "HighlightLike_highlightId_userId_key" ON "HighlightLike"("highlightId", "userId");
