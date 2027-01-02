import { describe, expect, it } from "vitest";
import { chaveDoDia, deveAlertar, INTERVALO_ALERTA_MS } from "./liturgiaCache";

describe("chaveDoDia", () => {
  it("sem data na URL, usa hoje", () => {
    expect(chaveDoDia("2027-01-02")).toBe("2027-01-02");
  });

  it("com data, completa com zeros", () => {
    expect(chaveDoDia("2027-01-02", "5", "3", "2026")).toBe("2026-03-05");
  });

  it("recusa datas que não existem", () => {
    expect(chaveDoDia("2027-01-02", "31", "2", "2026")).toBeNull();
    expect(chaveDoDia("2027-01-02", "x", "1", "2026")).toBeNull();
  });
});

describe("deveAlertar", () => {
  const agora = new Date("2027-01-02T12:00:00Z");

  it("alerta se nunca avisou", () => {
    expect(deveAlertar(null, agora)).toBe(true);
  });

  it("não repete dentro do intervalo", () => {
    expect(deveAlertar(new Date(agora.getTime() - INTERVALO_ALERTA_MS + 1), agora)).toBe(false);
  });

  it("volta a alertar depois do intervalo", () => {
    expect(deveAlertar(new Date(agora.getTime() - INTERVALO_ALERTA_MS), agora)).toBe(true);
  });
});
