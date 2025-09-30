-- CreateTable
CREATE TABLE "unsubscribed_users" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "phone" TEXT NOT NULL,
    "campaignId" TEXT NOT NULL,
    "submissionId" TEXT NOT NULL,
    "unsubscribedAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL,
    CONSTRAINT "unsubscribed_users_campaignId_fkey" FOREIGN KEY ("campaignId") REFERENCES "campaigns" ("id") ON DELETE CASCADE ON UPDATE CASCADE,
    CONSTRAINT "unsubscribed_users_submissionId_fkey" FOREIGN KEY ("submissionId") REFERENCES "submissions" ("id") ON DELETE CASCADE ON UPDATE CASCADE
);

-- CreateIndex
CREATE UNIQUE INDEX "unsubscribed_users_phone_campaignId_key" ON "unsubscribed_users"("phone", "campaignId");

-- CreateIndex  
CREATE INDEX "unsubscribed_users_campaignId_idx" ON "unsubscribed_users"("campaignId");

-- CreateIndex
CREATE INDEX "unsubscribed_users_phone_idx" ON "unsubscribed_users"("phone");