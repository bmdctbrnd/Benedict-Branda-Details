"use client";

import { useEffect, useRef, useState } from "react";
import type { Contact, Education, ExperienceRole, SkillGroup } from "@/types/resume";

export function SkillGroups({ groups }: { groups: SkillGroup[] }) {
  return (
    <div className="skill-grid">
      {groups.map((group) => (
        <article className="skill-card" key={group.name}>
          <h3>{group.name}</h3>
          <ul className="skill-list">
            {group.items.map((skill) => (
              <li key={skill}>{skill}</li>
            ))}
          </ul>
        </article>
      ))}
    </div>
  );
}

export function ExperienceTimeline({ roles }: { roles: ExperienceRole[] }) {
  return (
    <div className="experience-list">
      {roles.map((role) => (
        <article className="experience-card" key={`${role.employer}-${role.title}`}>
          <div>
            <p className="experience-employer">{role.employer}</p>
            <h3 className="experience-title">{role.title}</h3>
            {role.tenure ? (
              <p className="experience-tenure">
                Tenure supplied: {role.tenure}
              </p>
            ) : null}
          </div>
          <ul className="responsibility-list">
            {role.responsibilities.map((responsibility) => (
              <li key={responsibility}>{responsibility}</li>
            ))}
          </ul>
        </article>
      ))}
    </div>
  );
}

export function CareerOverview({ roles }: { roles: ExperienceRole[] }) {
  const [selectedRole, setSelectedRole] = useState<ExperienceRole | null>(null);
  const dialogRef = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;

    if (selectedRole && !dialog.open) {
      dialog.showModal();
    } else if (!selectedRole && dialog.open) {
      dialog.close();
    }
  }, [selectedRole]);

  return (
    <>
      <ol
        className="career-overview-grid"
        aria-label="Career history from most recent to earliest. Select a role to view details."
        tabIndex={0}
      >
        {roles.map((role, index) => (
          <li
            className={`career-overview-item ${
              index % 2 === 0 ? "is-left" : "is-right"
            }`}
            key={`${role.employer}-${role.title}`}
          >
            <article
              className="career-overview-card"
              role="button"
              tabIndex={0}
              aria-haspopup="dialog"
              aria-label={`View ${role.title} at ${role.employer}`}
              onClick={() => setSelectedRole(role)}
              onKeyDown={(event) => {
                if (event.key === "Enter" || event.key === " ") {
                  event.preventDefault();
                  setSelectedRole(role);
                }
              }}
            >
              <p className="experience-employer">{role.employer}</p>
              <h3>{role.title}</h3>
              <ul>
                {role.responsibilities.map((responsibility) => (
                  <li key={responsibility}>{responsibility}</li>
                ))}
              </ul>
              <span className="career-overview-open">View details ↗</span>
            </article>
            {role.tenure ? (
              <div className="career-tenure">
                <span className="career-tenure-label">Tenure</span>
                <span>{role.tenure}</span>
              </div>
            ) : null}
          </li>
        ))}
      </ol>
      <dialog
        className="career-modal"
        ref={dialogRef}
        aria-labelledby="career-modal-title"
        onClose={() => setSelectedRole(null)}
        onClick={(event) => {
          if (event.target === event.currentTarget) {
            dialogRef.current?.close();
          }
        }}
      >
        {selectedRole ? (
          <>
            <div className="career-modal-header">
              <div>
                <p className="experience-employer">{selectedRole.employer}</p>
                <h2 id="career-modal-title">{selectedRole.title}</h2>
                {selectedRole.tenure ? (
                  <p className="career-modal-tenure">
                    <span>Tenure</span> {selectedRole.tenure}
                  </p>
                ) : null}
              </div>
              <button
                className="career-modal-close"
                type="button"
                aria-label="Close career details"
                onClick={() => dialogRef.current?.close()}
              >
                ×
              </button>
            </div>
            <ul className="career-modal-responsibilities">
              {selectedRole.responsibilities.map((responsibility) => (
                <li key={responsibility}>{responsibility}</li>
              ))}
            </ul>
          </>
        ) : null}
      </dialog>
    </>
  );
}

export function EducationSection({ education }: { education: Education }) {
  return (
    <div className="education-card">
      <div>
        <p className="section-kicker">Education</p>
        <h3>{education.degree}</h3>
      </div>
      <div className="education-details">
        <p>{education.school}</p>
        <p>{education.years}</p>
      </div>
    </div>
  );
}

export function ContactSection({
  note,
  contact,
}: {
  note: string;
  contact: Contact;
}) {
  return (
    <div className="contact-panel">
      <div>
        <p className="section-kicker">03 / Contact</p>
        <h2>Let’s talk about quality.</h2>
        <p>{note}</p>
      </div>
      <address className="contact-details">
        <a href={`mailto:${contact.email}`}>{contact.email}</a>
        <a href={`tel:${contact.phone}`}>{contact.phone}</a>
        <span>{contact.location}</span>
        <div className="social-links">
          <a
            className="social-link"
            href={contact.linkedin}
            target="_blank"
            rel="noreferrer"
            aria-label="LinkedIn profile"
          >
            <svg viewBox="0 0 24 24" aria-hidden="true">
              <path d="M6.5 8.3H3.2V21h3.3V8.3ZM4.85 3A1.92 1.92 0 1 0 4.85 6.84 1.92 1.92 0 0 0 4.85 3ZM21 13.7c0-3.84-2.05-5.63-4.79-5.63A4.13 4.13 0 0 0 12.45 10V8.3H9.13V21h3.32v-6.29c0-1.66.31-3.27 2.37-3.27 2.03 0 2.06 1.9 2.06 3.38V21H21v-7.3Z" />
            </svg>
            <span>LinkedIn</span>
          </a>
          <a
            className="social-link"
            href={contact.github}
            target="_blank"
            rel="noreferrer"
            aria-label="GitHub profile"
          >
            <svg viewBox="0 0 24 24" aria-hidden="true">
              <path d="M12 2C6.48 2 2 6.58 2 12.23c0 4.52 2.87 8.35 6.84 9.71.5.1.68-.22.68-.49 0-.24-.01-1.05-.01-1.91-2.78.62-3.37-1.22-3.37-1.22-.45-1.18-1.11-1.49-1.11-1.49-.91-.64.07-.63.07-.63 1 .07 1.53 1.06 1.53 1.06.9 1.57 2.35 1.12 2.92.86.09-.67.35-1.12.64-1.38-2.22-.26-4.56-1.14-4.56-5.05 0-1.12.39-2.03 1.03-2.75-.1-.26-.45-1.3.1-2.71 0 0 .84-.28 2.75 1.05A9.3 9.3 0 0 1 12 6.1c.85 0 1.71.12 2.51.35 1.9-1.33 2.74-1.05 2.74-1.05.55 1.41.2 2.45.1 2.71.64.72 1.03 1.63 1.03 2.75 0 3.92-2.34 4.79-4.57 5.04.36.32.68.95.68 1.91 0 1.38-.01 2.49-.01 2.83 0 .27.18.59.69.49A10.2 10.2 0 0 0 22 12.23C22 6.58 17.52 2 12 2Z" />
            </svg>
            <span>GitHub</span>
          </a>
        </div>
      </address>
    </div>
  );
}
