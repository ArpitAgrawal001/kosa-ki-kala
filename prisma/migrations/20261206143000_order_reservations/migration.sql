ALTER TABLE "Order"
ADD COLUMN "checkoutAttemptId" TEXT,
ADD COLUMN "stockReserved" BOOLEAN NOT NULL DEFAULT false,
ADD COLUMN "reservationExpiresAt" TIMESTAMP(3);

CREATE UNIQUE INDEX "Order_checkoutAttemptId_key"
ON "Order"("checkoutAttemptId");

CREATE INDEX "Order_reservationExpiresAt_idx"
ON "Order"("reservationExpiresAt");
