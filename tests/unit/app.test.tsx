import "@testing-library/jest-dom/vitest";
import {
  cleanup,
  fireEvent,
  render,
  screen,
  within,
} from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import { App } from "../../src/App";
import { content } from "../../src/content";

afterEach(() => {
  cleanup();
  localStorage.clear();
  delete document.documentElement.dataset.theme;
});

describe("interface", () => {
  it("renderiza perfil, navegação e marcos da trajetória", () => {
    render(<App />);
    expect(
      screen.getByRole("heading", { level: 1, name: content.profile.name }),
    ).toBeInTheDocument();
    expect(
      screen.getByRole("link", { name: "Pular para o conteúdo" }),
    ).toHaveAttribute("href", "#conteudo");
    const nav = screen.getByRole("navigation", { name: "Principal" });
    expect(
      within(nav).getByRole("link", { name: "Trajetória" }),
    ).toHaveAttribute("href", "#trajetoria");
    expect(
      screen.getByRole("heading", { name: "Experiência profissional" }),
    ).toBeVisible();
  });

  it("exibe apenas contatos, foto, certificados e currículo cadastrados", () => {
    render(<App />);
    expect(screen.queryAllByRole("img")).toHaveLength(
      content.profile.photo ? 1 : 0,
    );
    const contact = screen.getByRole("region", {
      name: "Contato profissional",
    });
    expect(within(contact).queryAllByRole("link")).toHaveLength(
      content.contacts.links.length + Number(!!content.contacts.resume),
    );
    expect(
      Boolean(
        screen.queryByRole("heading", { name: "Cursos e certificações" }),
      ),
    ).toBe(content.certificates.length > 0);
  });

  it("persiste a troca de tema", () => {
    render(<App />);
    expect(document.documentElement.dataset.theme).toBe("dark");
    fireEvent.click(screen.getByRole("button", { name: "Ativar tema claro" }));
    expect(document.documentElement.dataset.theme).toBe("light");
    expect(localStorage.getItem("portfolio-theme")).toBe("light");
    cleanup();
    render(<App />);
    expect(
      screen.getByRole("button", { name: "Ativar tema escuro" }),
    ).toBeVisible();
  });
});
