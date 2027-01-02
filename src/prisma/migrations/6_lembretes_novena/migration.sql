-- AlterTable
ALTER TABLE "users" ADD COLUMN "lembretes_novena" BOOLEAN NOT NULL DEFAULT false;

-- CreateTable
CREATE TABLE "lembretes_novena_enviados" (
    "user_id" UUID NOT NULL,
    "novena" TEXT NOT NULL,
    "inicio" VARCHAR(10) NOT NULL,
    "enviado_em" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "lembretes_novena_enviados_pkey" PRIMARY KEY ("user_id","novena","inicio")
);

-- AddForeignKey
ALTER TABLE "lembretes_novena_enviados" ADD CONSTRAINT "lembretes_novena_enviados_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE;
