import { CalendarDays, CodeXml, Download, Mail } from "lucide-react";
import { content, formatDate, publicFile } from "./content";
import { Header } from "./components/Header";
import { Links } from "./components/Links";
import { Tags } from "./components/Tags";
import { Projects } from "./sections/Projects";
import { Trajectory } from "./sections/Trajectory";

export function App() {
  const { profile, contacts, skills, events, certificates, projects } = content;

  return (
    <>
      <a className="skip-link" href="#conteudo" tabIndex={0}>
        Pular para o conteúdo
      </a>
      <Header />
      <main id="conteudo" tabIndex={-1}>
        <section className="shell hero" id="inicio" aria-labelledby="nome">
          <div className="hero-copy">
            <p className="eyebrow hero-label">
              <CodeXml size={19} aria-hidden="true" /> {profile.headline}
            </p>
            <h1 id="nome">{profile.name}</h1>
            <p className="hero-intro">{profile.intro}</p>
            <div className="button-row">
              {projects.length > 0 && (
                <a className="button button-primary" href="#projetos">
                  Ver projetos
                </a>
              )}
              <a className="button button-secondary" href="#contato">
                Contato profissional
              </a>
            </div>
          </div>
          {profile.photo ? (
            <img
              className="hero-photo"
              src={publicFile(profile.photo.file)}
              alt={profile.photo.alt}
              width={profile.photo.width}
              height={profile.photo.height}
            />
          ) : (
            <div className="hero-art" aria-hidden="true">
              <div className="orbital">
                <span className="orbit orbit-one" />
                <span className="orbit orbit-two" />
                <span className="orbit orbit-three" />
                <span className="orbit orbit-four" />
                <span className="orbit orbit-five" />
                <span className="orbital-core">{profile.initials}</span>
              </div>
              <span className="plot-point point-top" />
              <span className="plot-point point-bottom" />
            </div>
          )}
        </section>

        <section
          className="section section-lined shell about"
          id="sobre"
          aria-labelledby="titulo-sobre"
        >
          <div>
            <h2 className="section-title" id="titulo-sobre">
              Sobre mim
            </h2>
            <p>{profile.about}</p>
          </div>
          <div>
            <h3>Áreas de interesse</h3>
            <Tags items={profile.interests} />
          </div>
        </section>

        <Projects />
        <Trajectory />

        <section
          className="section shell"
          id="competencias"
          aria-labelledby="titulo-competencias"
        >
          <h2 className="section-title" id="titulo-competencias">
            Tecnologias e competências
          </h2>
          <div className="skill-list">
            {skills.map(({ id, label, items }) => (
              <article className="skill-group" key={id}>
                <h3>{label}</h3>
                <Tags items={items} />
              </article>
            ))}
          </div>
        </section>

        {events.length > 0 && (
          <section
            className="section shell"
            id="eventos"
            aria-labelledby="titulo-eventos"
          >
            <h2 className="section-title" id="titulo-eventos">
              Eventos
            </h2>
            <ul className="event-list">
              {events.map(({ id, name, date, role, links }) => (
                <li key={id} className="event-item">
                  <span className="section-icon">
                    <CalendarDays size={24} aria-hidden="true" />
                  </span>
                  <div>
                    <h3>{name}</h3>
                    <p>
                      {role} · <time dateTime={date}>{formatDate(date)}</time>
                    </p>
                    <Links links={links} />
                  </div>
                </li>
              ))}
            </ul>
          </section>
        )}

        {certificates.length > 0 && (
          <section
            className="section shell"
            id="certificacoes"
            aria-labelledby="titulo-certificacoes"
          >
            <h2 className="section-title" id="titulo-certificacoes">
              Cursos e certificações
            </h2>
            <ul className="event-list">
              {certificates.map(({ id, name, issuer, date, links }) => (
                <li key={id} className="event-item">
                  <div>
                    <h3>{name}</h3>
                    <p>
                      {issuer} · <time dateTime={date}>{formatDate(date)}</time>
                    </p>
                    <Links links={links} />
                  </div>
                </li>
              ))}
            </ul>
          </section>
        )}

        <section
          className="section shell"
          id="contato"
          aria-labelledby="titulo-contato"
        >
          <div className="contact-panel">
            <span className="section-icon">
              <Mail size={24} aria-hidden="true" />
            </span>
            <h2 className="section-title" id="titulo-contato">
              Contato profissional
            </h2>
            <Links links={contacts.links} />
            {!contacts.links.length && (
              <p>Canais profissionais em atualização.</p>
            )}
            {contacts.resume && (
              <a
                className="button button-secondary"
                href={publicFile(contacts.resume.file)}
                download
              >
                <Download size={18} aria-hidden="true" />{" "}
                {contacts.resume.label}
              </a>
            )}
          </div>
        </section>
      </main>
      <footer className="site-footer">
        <div className="shell footer-inner">
          <div>
            <p className="entry-title">{profile.name}</p>
            <p>{profile.bio}</p>
          </div>
          <a href="#inicio">Voltar ao início</a>
        </div>
      </footer>
    </>
  );
}
