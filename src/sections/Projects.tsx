import {
  BriefcaseBusiness,
  CodeXml,
  MapPinned,
  Pizza,
  Sandwich,
} from "lucide-react";
import { content } from "../content";
import { Links } from "../components/Links";
import { Tags } from "../components/Tags";

const icons = new Map([
  ["bustrack", MapPinned],
  ["sgp", BriefcaseBusiness],
  ["borges-burger", Sandwich],
  ["mm-delivery", Pizza],
]);

export function Projects() {
  if (!content.projects.length) return null;

  return (
    <section
      className="section shell"
      id="projetos"
      aria-labelledby="titulo-projetos"
    >
      <h2 className="section-title" id="titulo-projetos">
        Projetos em destaque
      </h2>
      <ul className="project-grid">
        {content.projects.map((project) => {
          const Icon = icons.get(project.id) ?? CodeXml;
          return (
            <li key={project.id} className="project-card">
              <article>
                <div className="project-top">
                  <span className="section-icon">
                    <Icon size={24} aria-hidden="true" />
                  </span>
                  <span className="project-status">
                    {project.stage ?? "Estágio a confirmar"}
                  </span>
                </div>
                <p className="eyebrow">{project.category}</p>
                <h3>{project.name}</h3>
                {project.kind && <p className="project-kind">{project.kind}</p>}
                <p>{project.description}</p>
                <p className="objective">{project.objective}</p>
                <Tags items={project.technologies} />
                <Links links={project.links} />
              </article>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
