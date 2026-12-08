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

-- CreateTable
CREATE TABLE "Purchase" (
    "id" INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
    "demandId" INTEGER NOT NULL,
    "reference" TEXT NOT NULL,
    "description" TEXT NOT NULL,
    "highlightThree" BOOLEAN NOT NULL DEFAULT false,
    CONSTRAINT "Purchase_demandId_fkey" FOREIGN KEY ("demandId") REFERENCES "Demand" ("id") ON DELETE RESTRICT ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "PurchaseItem" (
    "id" INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
    "purchaseId" INTEGER NOT NULL,
    "description" TEXT NOT NULL,
    "quantity" REAL NOT NULL,
    "unit" TEXT NOT NULL,
    "specification" TEXT NOT NULL,
    CONSTRAINT "PurchaseItem_purchaseId_fkey" FOREIGN KEY ("purchaseId") REFERENCES "Purchase" ("id") ON DELETE RESTRICT ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "Requirement" (
    "id" INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
    "purchaseId" INTEGER NOT NULL,
    "description" TEXT NOT NULL,
    "required" BOOLEAN NOT NULL DEFAULT true,
    CONSTRAINT "Requirement_purchaseId_fkey" FOREIGN KEY ("purchaseId") REFERENCES "Purchase" ("id") ON DELETE RESTRICT ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "Supplier" (
    "id" INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
    "name" TEXT NOT NULL,
    "contact" TEXT NOT NULL
);

-- CreateTable
CREATE TABLE "Proposal" (
    "id" INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
    "purchaseId" INTEGER NOT NULL,
    "supplierId" INTEGER NOT NULL,
    "priceCents" INTEGER NOT NULL,
    "receivedOn" TEXT NOT NULL,
    "notes" TEXT NOT NULL,
    CONSTRAINT "Proposal_purchaseId_fkey" FOREIGN KEY ("purchaseId") REFERENCES "Purchase" ("id") ON DELETE RESTRICT ON UPDATE CASCADE,
    CONSTRAINT "Proposal_supplierId_fkey" FOREIGN KEY ("supplierId") REFERENCES "Supplier" ("id") ON DELETE RESTRICT ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "Evaluation" (
    "id" INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
    "purchaseId" INTEGER NOT NULL,
    "proposalId" INTEGER NOT NULL,
    "requirementId" INTEGER NOT NULL,
    "met" BOOLEAN NOT NULL,
    "notes" TEXT NOT NULL,
    "author" TEXT NOT NULL,
    CONSTRAINT "Evaluation_proposalId_purchaseId_fkey" FOREIGN KEY ("proposalId", "purchaseId") REFERENCES "Proposal" ("id", "purchaseId") ON DELETE RESTRICT ON UPDATE CASCADE,
    CONSTRAINT "Evaluation_requirementId_purchaseId_fkey" FOREIGN KEY ("requirementId", "purchaseId") REFERENCES "Requirement" ("id", "purchaseId") ON DELETE RESTRICT ON UPDATE CASCADE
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

-- CreateIndex
CREATE UNIQUE INDEX "Purchase_demandId_key" ON "Purchase"("demandId");

-- CreateIndex
CREATE UNIQUE INDEX "Requirement_id_purchaseId_key" ON "Requirement"("id", "purchaseId");

-- CreateIndex
CREATE UNIQUE INDEX "Proposal_id_purchaseId_key" ON "Proposal"("id", "purchaseId");

-- CreateIndex
CREATE UNIQUE INDEX "Evaluation_proposalId_requirementId_key" ON "Evaluation"("proposalId", "requirementId");

-- RS40/RNF03: auditoria e versões de prazo são append-only também no banco.
CREATE TRIGGER event_no_update BEFORE UPDATE ON "Event" BEGIN SELECT RAISE(ABORT, 'Historico imutavel'); END;
CREATE TRIGGER event_no_delete BEFORE DELETE ON "Event" BEGIN SELECT RAISE(ABORT, 'Historico imutavel'); END;
CREATE TRIGGER deadline_no_update BEFORE UPDATE ON "Deadline" BEGIN SELECT RAISE(ABORT, 'Prazo versionado imutavel'); END;
CREATE TRIGGER deadline_no_delete BEFORE DELETE ON "Deadline" BEGIN SELECT RAISE(ABORT, 'Prazo versionado imutavel'); END;
CREATE TRIGGER demand_no_delete BEFORE DELETE ON "Demand" BEGIN SELECT RAISE(ABORT, 'Use arquivamento'); END;
