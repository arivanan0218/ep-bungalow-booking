-- AlterEnum
ALTER TYPE "Role" ADD VALUE 'CARETAKER';

-- AlterTable
ALTER TABLE "Booking" ADD COLUMN     "cancellationReason" TEXT,
ADD COLUMN     "cancelledAt" TIMESTAMP(3),
ADD COLUMN     "cancelledBy" TEXT,
ADD COLUMN     "checkedInAt" TIMESTAMP(3),
ADD COLUMN     "checkedOutAt" TIMESTAMP(3),
ADD COLUMN     "isNoShow" BOOLEAN NOT NULL DEFAULT false,
ADD COLUMN     "isOfficial" BOOLEAN NOT NULL DEFAULT false,
ADD COLUMN     "isUrgent" BOOLEAN NOT NULL DEFAULT false,
ADD COLUMN     "noShowMarkedAt" TIMESTAMP(3),
ADD COLUMN     "overrideReason" TEXT,
ADD COLUMN     "refundStatus" TEXT,
ADD COLUMN     "urgentReason" TEXT;

-- AlterTable
ALTER TABLE "Room" ADD COLUMN     "isUnderMaintenance" BOOLEAN NOT NULL DEFAULT false,
ADD COLUMN     "maintenanceNotes" TEXT;

-- AlterTable
ALTER TABLE "User" ADD COLUMN     "department" TEXT,
ADD COLUMN     "designation" TEXT,
ADD COLUMN     "ministry" TEXT,
ADD COLUMN     "mobileNumber" TEXT,
ADD COLUMN     "nic" TEXT,
ADD COLUMN     "officeAddress" TEXT,
ADD COLUMN     "officeTelephone" TEXT;

-- CreateTable
CREATE TABLE "CheckInLog" (
    "id" TEXT NOT NULL,
    "bookingId" TEXT NOT NULL,
    "caretakerId" TEXT NOT NULL,
    "nicVerified" TEXT NOT NULL,
    "peopleCount" INTEGER NOT NULL,
    "actualCheckInTime" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "notes" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "CheckInLog_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "CheckOutLog" (
    "id" TEXT NOT NULL,
    "bookingId" TEXT NOT NULL,
    "caretakerId" TEXT NOT NULL,
    "actualCheckOutTime" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "maintenanceRequired" BOOLEAN NOT NULL DEFAULT false,
    "maintenanceNotes" TEXT,
    "notes" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "CheckOutLog_pkey" PRIMARY KEY ("id")
);

-- AddForeignKey
ALTER TABLE "CheckInLog" ADD CONSTRAINT "CheckInLog_bookingId_fkey" FOREIGN KEY ("bookingId") REFERENCES "Booking"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "CheckInLog" ADD CONSTRAINT "CheckInLog_caretakerId_fkey" FOREIGN KEY ("caretakerId") REFERENCES "User"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "CheckOutLog" ADD CONSTRAINT "CheckOutLog_bookingId_fkey" FOREIGN KEY ("bookingId") REFERENCES "Booking"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "CheckOutLog" ADD CONSTRAINT "CheckOutLog_caretakerId_fkey" FOREIGN KEY ("caretakerId") REFERENCES "User"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
