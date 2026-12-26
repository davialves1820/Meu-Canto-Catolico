-- CreateTable
CREATE TABLE "historico_leitura" (
    "id" UUID NOT NULL,
    "user_id" UUID NOT NULL,
    "tipo" TEXT NOT NULL,
    "referencia" TEXT NOT NULL,
    "grupo" TEXT,
    "nome" TEXT NOT NULL,
    "anotacao" TEXT,
    "realizado_em" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "dia" VARCHAR(10) NOT NULL,
    "fuso" TEXT NOT NULL,

    CONSTRAINT "historico_leitura_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "metas_leitura" (
    "id" UUID NOT NULL,
    "user_id" UUID NOT NULL,
    "tipo" TEXT NOT NULL,
    "livro" TEXT,
    "quantidade" INTEGER NOT NULL,
    "frequencia" TEXT NOT NULL,
    "inicio" VARCHAR(10) NOT NULL,
    "fim" VARCHAR(10),
    "pausada" BOOLEAN NOT NULL DEFAULT false,
    "criada_em" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "metas_leitura_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "historico_leitura_user_id_dia_realizado_em_idx" ON "historico_leitura"("user_id", "dia" DESC, "realizado_em" DESC);

-- CreateIndex
CREATE INDEX "metas_leitura_user_id_idx" ON "metas_leitura"("user_id");

-- AddForeignKey
ALTER TABLE "historico_leitura" ADD CONSTRAINT "historico_leitura_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "metas_leitura" ADD CONSTRAINT "metas_leitura_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE;
