-- CreateTable
CREATE TABLE "User" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "name" TEXT NOT NULL
);

-- CreateTable
CREATE TABLE "Contact" (
    "id" INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
    "name" TEXT NOT NULL,
    "sector" TEXT NOT NULL,
    "campus" TEXT NOT NULL,
    "email" TEXT
);

-- CreateTable
CREATE TABLE "Demand" (
    "id" INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
    "code" TEXT NOT NULL,
    "subject" TEXT NOT NULL,
    "description" TEXT NOT NULL,
    "processType" TEXT NOT NULL,
    "origin" TEXT NOT NULL,
    "originDetails" TEXT NOT NULL,
    "receivedOn" TEXT NOT NULL,
    "status" TEXT NOT NULL DEFAULT 'ASSESSORIA',
    "contactId" INTEGER,
    "createdAt" TEXT NOT NULL,
    "updatedAt" TEXT NOT NULL,
    CONSTRAINT "Demand_contactId_fkey" FOREIGN KEY ("contactId") REFERENCES "Contact" ("id") ON DELETE RESTRICT ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "Deadline" (
    "id" INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
    "demandId" INTEGER NOT NULL,
    "days" INTEGER NOT NULL,
    "unit" TEXT NOT NULL,
    "baseOn" TEXT NOT NULL,
    "dueOn" TEXT NOT NULL,
    "reason" TEXT NOT NULL,
    "previousId" INTEGER,
    "createdAt" TEXT NOT NULL,
    "author" TEXT NOT NULL,
    CONSTRAINT "Deadline_demandId_fkey" FOREIGN KEY ("demandId") REFERENCES "Demand" ("id") ON DELETE RESTRICT ON UPDATE CASCADE,
    CONSTRAINT "Deadline_previousId_fkey" FOREIGN KEY ("previousId") REFERENCES "Deadline" ("id") ON DELETE RESTRICT ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "InformationRequest" (
    "id" INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
    "demandId" INTEGER NOT NULL,
    "subject" TEXT NOT NULL,
    "content" TEXT NOT NULL,
    "contactId" INTEGER NOT NULL,
    "sentOn" TEXT NOT NULL,
    "dueOn" TEXT,
    "receivedOn" TEXT,
    "status" TEXT NOT NULL DEFAULT 'PENDENTE',
    CONSTRAINT "InformationRequest_demandId_fkey" FOREIGN KEY ("demandId") REFERENCES "Demand" ("id") ON DELETE RESTRICT ON UPDATE CASCADE,
    CONSTRAINT "InformationRequest_contactId_fkey" FOREIGN KEY ("contactId") REFERENCES "Contact" ("id") ON DELETE RESTRICT ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "Response" (
    "id" INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
    "demandId" INTEGER NOT NULL,
    "requestId" INTEGER,
    "sender" TEXT NOT NULL,
    "type" TEXT NOT NULL,
    "subject" TEXT NOT NULL,
    "content" TEXT NOT NULL,
    "receivedOn" TEXT NOT NULL,
    "keywords" TEXT NOT NULL DEFAULT '',
    "processType" TEXT NOT NULL DEFAULT '',
    CONSTRAINT "Response_demandId_fkey" FOREIGN KEY ("demandId") REFERENCES "Demand" ("id") ON DELETE RESTRICT ON UPDATE CASCADE,
    CONSTRAINT "Response_requestId_demandId_fkey" FOREIGN KEY ("requestId", "demandId") REFERENCES "InformationRequest" ("id", "demandId") ON DELETE RESTRICT ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "Document" (
    "id" INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
    "demandId" INTEGER NOT NULL,
    "requestId" INTEGER,
    "responseId" INTEGER,
    "originalName" TEXT NOT NULL,
    "storedName" TEXT NOT NULL,
    "mime" TEXT NOT NULL,
    "size" INTEGER NOT NULL,
    "type" TEXT NOT NULL,
    "createdAt" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    CONSTRAINT "Document_demandId_fkey" FOREIGN KEY ("demandId") REFERENCES "Demand" ("id") ON DELETE RESTRICT ON UPDATE CASCADE,
    CONSTRAINT "Document_requestId_demandId_fkey" FOREIGN KEY ("requestId", "demandId") REFERENCES "InformationRequest" ("id", "demandId") ON DELETE RESTRICT ON UPDATE CASCADE,
    CONSTRAINT "Document_responseId_demandId_fkey" FOREIGN KEY ("responseId", "demandId") REFERENCES "Response" ("id", "demandId") ON DELETE RESTRICT ON UPDATE CASCADE,
    CONSTRAINT "Document_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User" ("id") ON DELETE RESTRICT ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "Flow" (
    "id" INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
    "demandId" INTEGER NOT NULL,
    "stage" TEXT NOT NULL,
    "occurredOn" TEXT NOT NULL,
    "destination" TEXT NOT NULL,
    "notes" TEXT NOT NULL,
    "signature" TEXT,
    CONSTRAINT "Flow_demandId_fkey" FOREIGN KEY ("demandId") REFERENCES "Demand" ("id") ON DELETE RESTRICT ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "Event" (
    "id" INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
    "demandId" INTEGER NOT NULL,
    "userId" TEXT NOT NULL,
    "action" TEXT NOT NULL,
    "entity" TEXT NOT NULL,
    "entityId" TEXT NOT NULL,
    "details" TEXT NOT NULL,
    "createdAt" TEXT NOT NULL,
    CONSTRAINT "Event_demandId_fkey" FOREIGN KEY ("demandId") REFERENCES "Demand" ("id") ON DELETE RESTRICT ON UPDATE CASCADE,
    CONSTRAINT "Event_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User" ("id") ON DELETE RESTRICT ON UPDATE CASCADE
);

-- CreateIndex
CREATE UNIQUE INDEX "Demand_code_key" ON "Demand"("code");

-- CreateIndex
CREATE UNIQUE INDEX "Deadline_previousId_key" ON "Deadline"("previousId");

-- CreateIndex
CREATE UNIQUE INDEX "InformationRequest_id_demandId_key" ON "InformationRequest"("id", "demandId");

-- CreateIndex
CREATE UNIQUE INDEX "Response_requestId_key" ON "Response"("requestId");

-- CreateIndex
CREATE UNIQUE INDEX "Response_requestId_demandId_key" ON "Response"("requestId", "demandId");

-- CreateIndex
CREATE UNIQUE INDEX "Response_id_demandId_key" ON "Response"("id", "demandId");

-- CreateIndex
CREATE UNIQUE INDEX "Document_storedName_key" ON "Document"("storedName");

-- CreateIndex
CREATE INDEX "Event_demandId_createdAt_idx" ON "Event"("demandId", "createdAt");

-- RS40/RNF03: auditoria e versões de prazo são protegidas contra edição e exclusão no banco.
CREATE TRIGGER event_no_update BEFORE UPDATE ON "Event" BEGIN SELECT RAISE(ABORT, 'Historico imutavel'); END;
CREATE TRIGGER event_no_delete BEFORE DELETE ON "Event" BEGIN SELECT RAISE(ABORT, 'Historico imutavel'); END;
CREATE TRIGGER deadline_no_update BEFORE UPDATE ON "Deadline" BEGIN SELECT RAISE(ABORT, 'Prazo versionado imutavel'); END;
CREATE TRIGGER deadline_no_delete BEFORE DELETE ON "Deadline" BEGIN SELECT RAISE(ABORT, 'Prazo versionado imutavel'); END;
CREATE TRIGGER demand_no_delete BEFORE DELETE ON "Demand" BEGIN SELECT RAISE(ABORT, 'Use arquivamento'); END;
