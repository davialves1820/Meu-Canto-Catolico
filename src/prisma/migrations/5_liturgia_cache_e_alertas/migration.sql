-- CreateTable
CREATE TABLE "liturgia_dia" (
    "dia" VARCHAR(10) NOT NULL,
    "dados" JSONB NOT NULL,
    "atualizado_em" TIMESTAMPTZ(6) NOT NULL,

    CONSTRAINT "liturgia_dia_pkey" PRIMARY KEY ("dia")
);

-- CreateTable
CREATE TABLE "alertas_enviados" (
    "chave" TEXT NOT NULL,
    "enviado_em" TIMESTAMPTZ(6) NOT NULL,

    CONSTRAINT "alertas_enviados_pkey" PRIMARY KEY ("chave")
);
