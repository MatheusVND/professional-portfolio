import { existsSync, lstatSync, readFileSync } from "node:fs";
import { join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { z } from "zod";

export const root = fileURLToPath(new URL("../", import.meta.url));

const text = z.string().trim().min(1).max(700);
const id = z.string().regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/);
const date = z.iso.date();
const list = z
  .array(text)
  .refine((items) => new Set(items).size === items.length, "Itens repetidos.");
/**
 * @template {z.ZodType<{ id: string }>} T
 * @param {T} item
 */
function entity(item) {
  return z
    .array(item)
    .refine(
      (items) => new Set(items.map((entry) => entry.id)).size === items.length,
      "Identificadores repetidos.",
    );
}

const url = z
  .string()
  .max(250)
  .refine((value) => {
    if (/^mailto:[^\s@?&#]+@[^\s@?&#]+\.[^\s@?&#]+$/u.test(value)) return true;
    try {
      const parsed = new URL(value);
      return (
        parsed.protocol === "https:" &&
        /^https:\/\//.test(value) &&
        !parsed.username &&
        !parsed.password &&
        !parsed.search &&
        !parsed.port &&
        !/[\\\p{C}\s]/u.test(value) &&
        parsed.hostname.includes(".") &&
        !/\.(?:localhost|local|internal)$/i.test(parsed.hostname) &&
        !/^(\d+\.){3}\d+$/.test(parsed.hostname)
      );
    } catch {
      return false;
    }
  }, "Use um endereço HTTPS público ou um e-mail profissional, sem credenciais nem parâmetros.");

const links = z
  .array(z.strictObject({ label: text, url }))
  .refine(
    (items) => new Set(items.map((item) => item.url)).size === items.length,
    "Links repetidos.",
  );
const photo = z.strictObject({
  file: z.string().regex(/^images\/foto-profissional\.(avif|webp|jpe?g|png)$/),
  alt: text,
  width: z.number().int().positive().max(4000),
  height: z.number().int().positive().max(4000),
});
const experience = z
  .strictObject({
    id,
    role: text,
    company: text,
    start: date,
    end: date.nullable(),
    expectedEnd: z.boolean(),
    activities: list,
  })
  .refine(
    (item) =>
      (!item.end || item.end >= item.start) &&
      (!item.expectedEnd || !!item.end),
    "Revise as datas da experiência.",
  );
const education = z
  .strictObject({
    id,
    degree: text,
    period: z.number().int().positive(),
    totalPeriods: z.number().int().positive(),
    institution: text.nullable(),
    status: text,
  })
  .refine(
    (item) => item.period <= item.totalPeriods,
    "O período excede o total.",
  );
const project = z.strictObject({
  id,
  name: text,
  kind: z
    .enum(["Acadêmico", "Pessoal", "Comercial", "Protótipo", "Outro"])
    .nullable(),
  stage: z
    .enum([
      "Planejado",
      "Proposta",
      "Protótipo",
      "Em desenvolvimento",
      "Concluído",
      "Em produção",
      "Pausado",
      "Arquivado",
    ])
    .nullable(),
  visible: z.boolean(),
  category: text,
  objective: text,
  description: text,
  technologies: list,
  links,
});

export const schemas = {
  profile: z.strictObject({
    name: text,
    shortName: text,
    initials: z.string().regex(/^[A-Z]{2,4}$/),
    headline: text,
    bio: text,
    intro: text,
    about: text,
    interests: list,
    photo: photo.nullable(),
  }),
  experience: entity(experience).min(1),
  education: entity(education).min(1),
  projects: entity(project),
  skills: entity(z.strictObject({ id, label: text, items: list })),
  events: entity(z.strictObject({ id, name: text, date, role: text, links })),
  certificates: entity(
    z.strictObject({ id, name: text, issuer: text, date, links }),
  ),
  contacts: z.strictObject({
    links,
    resume: z
      .strictObject({
        file: z.literal("curriculo-revisado.pdf"),
        label: text,
      })
      .nullable(),
  }),
};

/**
 * @template {keyof typeof schemas} T
 * @param {T} key
 * @param {string} directory
 * @returns {z.output<(typeof schemas)[T]>}
 */
export function readEntry(key, directory = root) {
  let data;
  try {
    data = JSON.parse(
      readFileSync(join(directory, "src", "data", key + ".json"), "utf8"),
    );
  } catch {
    throw new Error(key + ".json ausente ou com JSON inválido.");
  }

  const result = schemas[key].safeParse(data);
  if (!result.success) {
    const diagnostics = result.error.issues.map((issue) => {
      return (issue.path.join(".") || "(raiz)") + " [" + issue.code + "]";
    });
    throw new Error(key + ".json: " + diagnostics.join(", "));
  }
  return result.data;
}

/** @param {string} directory @param {string} file */
export function validateAsset(directory, file) {
  const path = resolve(directory, "public", file);
  if (!existsSync(path) || !lstatSync(path).isFile()) {
    throw new Error("Arquivo público referenciado ausente ou inválido.");
  }
  const { size } = lstatSync(path);
  if (size === 0 || size > 2_000_000) {
    throw new Error("Arquivo público vazio ou acima do limite de 2 MB.");
  }
}

export function readContent({ directory = root, publication = false } = {}) {
  const profile = readEntry("profile", directory);
  const contacts = readEntry("contacts", directory);
  const projects = readEntry("projects", directory).filter(
    (item) => item.visible,
  );
  if (profile.photo) validateAsset(directory, profile.photo.file);
  if (contacts.resume) validateAsset(directory, contacts.resume.file);
  if (publication && !contacts.links.length) {
    throw new Error(
      "Publicação exige pelo menos um canal profissional confirmado.",
    );
  }
  if (publication && projects.some((item) => !item.kind || !item.stage)) {
    throw new Error(
      "Confirme o tipo e o estágio dos projetos visíveis ou oculte os que não serão publicados.",
    );
  }
  return {
    profile,
    contacts,
    projects,
    experience: readEntry("experience", directory),
    education: readEntry("education", directory),
    skills: readEntry("skills", directory),
    events: readEntry("events", directory),
    certificates: readEntry("certificates", directory),
  };
}

/** @typedef {ReturnType<typeof readContent>} PublicContent */
