-- CreateTable
CREATE TABLE "parent_student_requests" (
    "id" TEXT NOT NULL,
    "parentId" TEXT NOT NULL,
    "studentId" TEXT NOT NULL,
    "status" TEXT NOT NULL DEFAULT 'PENDING',
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "approvedAt" TIMESTAMP(3),
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "parent_student_requests_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "parent_student_relationships" (
    "id" TEXT NOT NULL,
    "parentId" TEXT NOT NULL,
    "studentId" TEXT NOT NULL,
    "active" BOOLEAN NOT NULL DEFAULT true,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "parent_student_relationships_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "parent_student_requests_parent_student_status_key" ON "parent_student_requests"("parentId", "studentId", "status");

-- CreateIndex
CREATE INDEX "parent_student_requests_parentId_status_idx" ON "parent_student_requests"("parentId", "status");

-- CreateIndex
CREATE INDEX "parent_student_requests_studentId_status_idx" ON "parent_student_requests"("studentId", "status");

-- CreateIndex
CREATE UNIQUE INDEX "parent_student_relationships_parentId_studentId_key" ON "parent_student_relationships"("parentId", "studentId");

-- CreateIndex
CREATE INDEX "parent_student_relationships_parentId_active_idx" ON "parent_student_relationships"("parentId", "active");

-- CreateIndex
CREATE INDEX "parent_student_relationships_studentId_active_idx" ON "parent_student_relationships"("studentId", "active");

-- AddForeignKey
ALTER TABLE "parent_student_requests" ADD CONSTRAINT "parent_student_requests_parentId_fkey" FOREIGN KEY ("parentId") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "parent_student_requests" ADD CONSTRAINT "parent_student_requests_studentId_fkey" FOREIGN KEY ("studentId") REFERENCES "students"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "parent_student_relationships" ADD CONSTRAINT "parent_student_relationships_parentId_fkey" FOREIGN KEY ("parentId") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "parent_student_relationships" ADD CONSTRAINT "parent_student_relationships_studentId_fkey" FOREIGN KEY ("studentId") REFERENCES "students"("id") ON DELETE CASCADE ON UPDATE CASCADE;
