import type { PublicContent } from "../scripts/content-model.mjs";
import publicContent from "virtual:portfolio-content";

export const content: PublicContent = publicContent;

const dateFormat = new Intl.DateTimeFormat("pt-BR", {
  dateStyle: "long",
  timeZone: "UTC",
});

export function formatDate(value: string) {
  return dateFormat.format(new Date(value + "T00:00:00Z"));
}

export function publicFile(path: string) {
  return import.meta.env.BASE_URL + path;
}
