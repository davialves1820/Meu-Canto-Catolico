import { describe, expect, it } from "vitest";
import {
  calcularProgresso,
  descreverMeta,
  diaNoFuso,
  diaValido,
  fusoValido,
  inicioDaSemana,
  validarMeta,
  type DadosMeta,
} from "./historico";

const meta = (extra: Partial<DadosMeta> = {}): DadosMeta => ({
  tipo: "rosario",
  quantidade: 1,
  frequencia: "diaria",
  inicio: "2026-12-01",
  fim: null,
  ...extra,
});

describe("fuso e dias", () => {
  it("usa o dia do fuso do usuário, não o do servidor", () => {
    const instante = new Date("2026-12-24T02:30:00Z");
    expect(diaNoFuso(instante, "America/Sao_Paulo")).toBe("2026-12-23");
    expect(diaNoFuso(instante, "Europe/Lisbon")).toBe("2026-12-24");
  });

  it("recusa fusos e datas inválidos", () => {
    expect(fusoValido("America/Sao_Paulo")).toBe(true);
    expect(fusoValido("Marte/Olympus")).toBe(false);
    expect(fusoValido(42)).toBe(false);
    expect(diaValido("2026-02-30")).toBe(false);
    expect(diaValido("2026-12-23")).toBe(true);
  });

  it("a semana começa no domingo", () => {
    expect(inicioDaSemana("2026-12-23")).toBe("2026-12-20"); // quarta
    expect(inicioDaSemana("2026-12-20")).toBe("2026-12-20"); // domingo
    expect(inicioDaSemana("2026-12-26")).toBe("2026-12-20"); // sábado
  });
});

describe("validarMeta", () => {
  it("aceita uma meta correta", () => {
    expect(validarMeta(meta({ fim: "2026-12-31" }))).toBeNull();
  });

  it("recusa quantidade zero, negativa ou fracionada", () => {
    expect(validarMeta(meta({ quantidade: 0 }))).toMatch(/pelo menos 1/);
    expect(validarMeta(meta({ quantidade: -2 }))).toMatch(/pelo menos 1/);
    expect(validarMeta(meta({ quantidade: 1.5 }))).toMatch(/pelo menos 1/);
  });

  it("recusa data final anterior à inicial", () => {
    expect(validarMeta(meta({ inicio: "2026-12-10", fim: "2026-12-09" }))).toMatch(/anterior/);
  });
});

describe("calcularProgresso", () => {
  const registros = [
    { tipo: "rosario", dia: "2026-12-23" },
    { tipo: "rosario", dia: "2026-12-22" },
    { tipo: "liturgia", dia: "2026-12-23" },
  ];

  it("meta diária conta só o dia de hoje e só o tipo da meta", () => {
    const p = calcularProgresso(meta({ quantidade: 2 }), registros, "2026-12-23");
    expect(p).toMatchObject({ feito: 1, alvo: 2, concluida: false, percentual: 50 });
  });

  it("reinicia no dia seguinte", () => {
    const p = calcularProgresso(meta(), registros, "2026-12-24");
    expect(p).toMatchObject({ feito: 0, concluida: false });
  });

  it("meta semanal soma a semana corrente, de domingo a sábado", () => {
    const todos = [...registros, { tipo: "rosario", dia: "2026-12-19" }]; // sábado anterior
    const p = calcularProgresso(meta({ frequencia: "semanal", quantidade: 3 }), todos, "2026-12-23");
    expect(p.feito).toBe(2);
    expect(p.periodo).toEqual({ de: "2026-12-20", ate: "2026-12-26" });
  });

  it("não conta registros anteriores ao início da meta", () => {
    const p = calcularProgresso(meta({ frequencia: "semanal", inicio: "2026-12-23" }), registros, "2026-12-23");
    expect(p.feito).toBe(1);
  });

  it("limita o percentual a 100 e marca como concluída", () => {
    const p = calcularProgresso(meta({ quantidade: 1 }), [...registros, { tipo: "rosario", dia: "2026-12-23" }], "2026-12-23");
    expect(p).toMatchObject({ feito: 2, concluida: true, percentual: 100 });
  });

  it("apagar um registro recalcula o progresso", () => {
    const sem = registros.filter((r) => !(r.tipo === "rosario" && r.dia === "2026-12-23"));
    expect(calcularProgresso(meta(), sem, "2026-12-23").feito).toBe(0);
  });

  it("identifica metas futuras e encerradas", () => {
    expect(calcularProgresso(meta({ inicio: "2027-01-01" }), registros, "2026-12-23").situacao).toBe("futura");
    expect(calcularProgresso(meta({ fim: "2026-12-10" }), registros, "2026-12-23").situacao).toBe("encerrada");
  });
});

describe("descreverMeta", () => {
  it("usa singular e plural", () => {
    expect(descreverMeta({ tipo: "rosario", quantidade: 1, frequencia: "diaria" })).toBe("1 terço por dia");
    expect(descreverMeta({ tipo: "liturgia", quantidade: 5, frequencia: "semanal" })).toBe("5 liturgias por semana");
  });
});
