import { BriefcaseBusiness, GraduationCap } from "lucide-react";
import { content, formatDate } from "../content";

export function Trajectory() {
  return (
    <section
      className="section shell"
      id="trajetoria"
      aria-labelledby="titulo-trajetoria"
    >
      <h2 className="section-title" id="titulo-trajetoria">
        Trajetória
      </h2>
      <div className="trajectory-grid">
        <article className="trajectory-card">
          <div className="section-icon">
            <BriefcaseBusiness size={22} aria-hidden="true" />
          </div>
          <h3>Experiência profissional</h3>
          {content.experience.map(
            ({ id, role, company, start, end, expectedEnd, activities }) => (
              <div className="timeline-entry" key={id}>
                <p className="entry-title">
                  {role} · {company}
                </p>
                <p className="date-line">
                  <time dateTime={start}>{formatDate(start)}</time>
                  {end && (
                    <>
                      {" "}
                      a <time dateTime={end}>{formatDate(end)}</time>
                      {expectedEnd && " (previsto)"}
                    </>
                  )}
                </p>
                <ul className="activity-list">
                  {activities.map((activity) => (
                    <li key={activity}>{activity}</li>
                  ))}
                </ul>
              </div>
            ),
          )}
        </article>
        <article className="trajectory-card">
          <div className="section-icon">
            <GraduationCap size={22} aria-hidden="true" />
          </div>
          <h3>Formação acadêmica</h3>
          {content.education.map(
            ({ id, degree, period, totalPeriods, institution, status }) => (
              <div className="timeline-entry" key={id}>
                <p className="entry-title">{degree}</p>
                {institution && <p>{institution}</p>}
                <p className="date-line">
                  {period}º de {totalPeriods} períodos · {status}
                </p>
              </div>
            ),
          )}
        </article>
      </div>
    </section>
  );
}
