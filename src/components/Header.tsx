import { useEffect, useRef, useState } from "react";
import { Menu, Moon, Sun, X } from "lucide-react";
import { content } from "../content";

const navigation = [
  ["sobre", "Sobre"],
  ["projetos", "Projetos"],
  ["trajetoria", "Trajetória"],
  ["contato", "Contato"],
];

function readTheme() {
  try {
    return localStorage.getItem("portfolio-theme") === "light"
      ? "light"
      : "dark";
  } catch {
    return "dark";
  }
}

export function Header() {
  const [theme, setTheme] = useState(readTheme);
  const [open, setOpen] = useState(false);
  const menu = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    document.documentElement.dataset.theme = theme;
    try {
      localStorage.setItem("portfolio-theme", theme);
    } catch {
      // O tema continua disponível durante a visita.
    }
  }, [theme]);

  return (
    <header
      className="site-header"
      onKeyDown={(event) => {
        if (event.key === "Escape" && open) {
          setOpen(false);
          menu.current?.focus();
        }
      }}
    >
      <div className="shell header-inner">
        <a className="brand" href="#inicio" onClick={() => setOpen(false)}>
          <span className="brand-mark" aria-hidden="true">
            {content.profile.initials}
          </span>
          <span>{content.profile.shortName}</span>
        </a>
        <nav
          id="navegacao"
          className="site-nav"
          aria-label="Principal"
          data-open={open}
        >
          {navigation
            .filter(([id]) => id !== "projetos" || content.projects.length > 0)
            .map(([id, name]) => (
              <a key={id} href={"#" + id} onClick={() => setOpen(false)}>
                {name}
              </a>
            ))}
        </nav>
        <div className="header-actions">
          <button
            className="icon-button"
            type="button"
            aria-label={
              theme === "dark" ? "Ativar tema claro" : "Ativar tema escuro"
            }
            onClick={() => setTheme(theme === "dark" ? "light" : "dark")}
          >
            {theme === "dark" ? (
              <Sun aria-hidden="true" />
            ) : (
              <Moon aria-hidden="true" />
            )}
          </button>
          <button
            ref={menu}
            className="icon-button menu-button"
            type="button"
            aria-expanded={open}
            aria-controls="navegacao"
            aria-label={open ? "Fechar menu" : "Abrir menu"}
            onClick={() => setOpen(!open)}
          >
            {open ? <X aria-hidden="true" /> : <Menu aria-hidden="true" />}
          </button>
        </div>
      </div>
    </header>
  );
}
