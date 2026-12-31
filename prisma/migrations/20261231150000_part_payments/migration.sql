-- AlterEnum
ALTER TYPE "PaymentStatus" ADD VALUE 'PARTIAL' BEFORE 'PAID';

-- AlterTable
ALTER TABLE "Order" ADD COLUMN "paidAmount" DECIMAL(12,2) NOT NULL DEFAULT 0;

-- CreateTable
CREATE TABLE "Payment" (
    "id" TEXT NOT NULL,
    "orderId" TEXT NOT NULL,
    "amount" DECIMAL(12,2) NOT NULL,
    "method" "PaymentMethod" NOT NULL,
    "note" TEXT,
    "receivedBy" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "Payment_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "Payment_orderId_idx" ON "Payment"("orderId");

-- AddForeignKey
ALTER TABLE "Payment" ADD CONSTRAINT "Payment_orderId_fkey" FOREIGN KEY ("orderId") REFERENCES "Order"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- Orders that were already paid in full get one payment for the whole amount.
UPDATE "Order" SET "paidAmount" = "total" WHERE "paymentStatus" IN ('PAID', 'REFUNDED');
INSERT INTO "Payment" ("id", "orderId", "amount", "method", "createdAt")
SELECT 'pay_' || "id", "id", "total", "paymentMethod", "createdAt" FROM "Order" WHERE "paymentStatus" IN ('PAID', 'REFUNDED') AND "total" > 0;
