// @vitest-environment node
import { describe, expect, it } from "vitest";
import { readContent, schemas } from "../../scripts/content-model.mjs";
import { formatDate } from "../../src/content";

describe("conteúdo", () => {
  it("carrega todas as seções com os esquemas ativos", () => {
    const data = readContent();
    expect(data.profile.name).toBeTruthy();
    expect(data.experience.length).toBeGreaterThan(0);
    expect(data.education.length).toBeGreaterThan(0);
    expect(data.projects.every((item) => item.visible)).toBe(true);
  });

  it("exige data real no calendário", () => {
    const event = {
      id: "evento",
      name: "Evento",
      date: "2026-02-30",
      role: "Participante",
      links: [],
    };
    expect(schemas.events.safeParse([event]).success).toBe(false);
  });

  it("valida período e rejeita identificadores duplicados", () => {
    const course = {
      id: "curso",
      degree: "Curso",
      period: 3,
      totalPeriods: 2,
      institution: null,
      status: "Em andamento",
    };
    expect(schemas.education.safeParse([course]).success).toBe(false);
    course.period = 1;
    expect(schemas.education.safeParse([course, course]).success).toBe(false);
  });

  it("restringe protocolos, parâmetros e credenciais em links", () => {
    const invalid = [
      "http://example.com",
      "javascript:void(0)",
      "https://example.com/?" + "ref=test",
      "https://" + "dev:sample@" + "example.com",
      "https://127.0.0.1",
      "mailto:exemplo@example.com?body=teste",
    ];
    for (const url of invalid) {
      expect(
        schemas.contacts.safeParse({
          links: [{ label: "Exemplo", url }],
          resume: null,
        }).success,
      ).toBe(false);
    }
    expect(
      schemas.contacts.safeParse({
        links: [{ label: "Exemplo", url: "https://example.com/perfil" }],
        resume: null,
      }).success,
    ).toBe(true);
  });

  it("rejeita travessia de diretórios e propriedades inesperadas", () => {
    expect(
      schemas.contacts.safeParse({
        links: [],
        resume: { file: "../curriculo-revisado.pdf", label: "Currículo" },
      }).success,
    ).toBe(false);
    expect(
      schemas.profile.safeParse({ ...readContent().profile, extra: true })
        .success,
    ).toBe(false);
  });

  it("formata data em pt-BR sem deslocamento de fuso", () => {
    expect(formatDate("2026-11-28")).toBe("28 de novembro de 2026");
  });

  it("impede o deploy quando falta contato ou classificação dos projetos ativos", () => {
    const data = readContent();
    if (
      !data.contacts.links.length ||
      data.projects.some((item) => !item.kind || !item.stage)
    ) {
      expect(() => readContent({ publication: true })).toThrow();
    } else {
      expect(readContent({ publication: true })).toEqual(data);
    }
  });
});
