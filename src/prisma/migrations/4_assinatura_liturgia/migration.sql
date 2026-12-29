-- CreateTable
CREATE TABLE "assinaturas_liturgia" (
    "id" UUID NOT NULL,
    "email" TEXT NOT NULL,
    "confirmada_em" TIMESTAMPTZ(6),
    "criada_em" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "confirmacao_enviada_em" TIMESTAMPTZ(6),
    "ultimo_envio" VARCHAR(10),

    CONSTRAINT "assinaturas_liturgia_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "assinaturas_liturgia_email_key" ON "assinaturas_liturgia"("email");
