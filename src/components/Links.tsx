import { ExternalLink } from "lucide-react";
import type { PublicContent } from "../../scripts/content-model.mjs";

type Link = PublicContent["contacts"]["links"][number];

export function Links({ links }: { links: Link[] }) {
  if (!links.length) return null;

  return (
    <ul className="link-list">
      {links.map(({ url, label }) => (
        <li key={url}>
          <a href={url} rel="noreferrer">
            {label}
            <ExternalLink size={15} aria-hidden="true" />
          </a>
        </li>
      ))}
    </ul>
  );
}
