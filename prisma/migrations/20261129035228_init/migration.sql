-- CreateTable
CREATE TABLE "CareHome" (
    "id" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "location" TEXT NOT NULL,
    "status" TEXT NOT NULL DEFAULT 'active',
    "youngPersonsCount" INTEGER NOT NULL DEFAULT 0,
    "manager" TEXT NOT NULL,
    "phone" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "CareHome_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "YoungPerson" (
    "id" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "dateOfBirth" TIMESTAMP(3) NOT NULL,
    "roomNumber" TEXT NOT NULL,
    "careHomeId" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "YoungPerson_pkey" PRIMARY KEY ("id")
);

-- AddForeignKey
ALTER TABLE "YoungPerson" ADD CONSTRAINT "YoungPerson_careHomeId_fkey" FOREIGN KEY ("careHomeId") REFERENCES "CareHome"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
