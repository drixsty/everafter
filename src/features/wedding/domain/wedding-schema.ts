import { parse } from "yaml";
import { z } from "zod";
import type { WeddingDayCode } from "./wedding-day";

const dayCodeSchema = z.enum(["dot", "mairie", "eglise-soiree"] satisfies readonly WeddingDayCode[]);

const isoDateTime = z
  .string()
  .trim()
  .refine((value) => !Number.isNaN(Date.parse(value)), {
    message: "Date/heure ISO invalide (ex. 2027-04-15T10:00:00+01:00)",
  });

const localizedDay = z.object({
  label: z.string().trim().min(1),
  title: z.string().trim().min(1),
  description: z.string().trim().min(1),
  venue: z.string().trim().min(1),
  address: z.string().trim().default(""),
  dress: z.string().trim().min(1),
});

const dayItem = z.object({
  id: z.union([z.literal(1), z.literal(2), z.literal(3)]),
  code: dayCodeSchema,
  startsAt: isoDateTime,
  hasSeating: z.boolean(),
  confirmed: z.boolean().default(false),
  image: z.string().trim().startsWith("/", "Chemin d'image relatif attendu (ex. /media/...)"),
  fr: localizedDay,
  en: localizedDay,
});

const httpUrl = z
  .string()
  .trim()
  .url("URL invalide")
  .refine((value) => value.startsWith("https://") || value.startsWith("http://"), {
    message: "L'URL du studio doit commencer par https:// ou http://",
  });

export const weddingFileSchema = z
  .object({
    version: z.literal(1),
    couple: z.object({
      first: z.string().trim().min(1),
      second: z.string().trim().min(1),
      initials: z.string().trim().min(1),
    }),
    location: z.object({
      city: z.string().trim().min(1),
      timezone: z.string().trim().min(1),
    }),
    dates: z.object({
      startsAt: isoDateTime,
      rsvpDeadline: z
        .string()
        .trim()
        .regex(/^\d{4}-\d{2}-\d{2}$/, "Format attendu : AAAA-MM-JJ"),
      monthBadge: z.string().trim().min(1),
    }),
    media: z.object({
      saveTheDateVideo: z.string().trim().startsWith("/", "Chemin vidéo relatif attendu (ex. /media/...)"),
    }),
    studio: z.object({
      name: z.string().trim().min(1),
      url: httpUrl,
    }),
    days: z.array(dayItem).length(3, "3 journées attendues (id 1, 2 et 3)"),
  })
  .refine((file) => new Set(file.days.map((day) => day.id)).size === file.days.length, {
    message: "Chaque journée doit avoir un `id` unique (1, 2 ou 3)",
  })
  .refine((file) => new Set(file.days.map((day) => day.code)).size === file.days.length, {
    message: "Chaque journée doit avoir un `code` unique (dot, mairie, eglise-soiree)",
  });

export type WeddingFile = z.infer<typeof weddingFileSchema>;
export type WeddingLocale = "fr" | "en";

export interface LocalizedWeddingDay {
  readonly id: 1 | 2 | 3;
  readonly code: WeddingDayCode;
  readonly startsAt: string;
  readonly hasSeating: boolean;
  readonly confirmed: boolean;
  readonly image: string;
  readonly label: string;
  readonly title: string;
  readonly description: string;
  readonly venue: string;
  readonly address: string;
  readonly dress: string;
}

export interface LocalizedWeddingConfig {
  readonly couple: {
    readonly first: string;
    readonly second: string;
    readonly initials: string;
  };
  readonly city: string;
  readonly timezone: string;
  readonly startsAt: string;
  readonly rsvpDeadline: string;
  readonly monthBadge: string;
  readonly saveTheDateVideo: string;
  readonly studio: {
    readonly name: string;
    readonly url: string;
  };
  readonly days: readonly LocalizedWeddingDay[];
}

/** Lit et valide `content/wedding.yaml` ; lève une erreur explicite si le fichier est mal formé. */
export const parseWeddingYaml = (source: string): WeddingFile => {
  const result = weddingFileSchema.safeParse(parse(source));
  if (!result.success) {
    const details = result.error.issues.map((issue) => `• ${issue.path.join(".")} : ${issue.message}`).join("\n");
    throw new Error(`content/wedding.yaml est invalide :\n${details}`);
  }
  return result.data;
};

/** Extrait la configuration du mariage prête pour une langue donnée. */
export const localizeWeddingConfig = (file: WeddingFile, locale: WeddingLocale): LocalizedWeddingConfig => ({
  couple: file.couple,
  city: file.location.city,
  timezone: file.location.timezone,
  startsAt: file.dates.startsAt,
  rsvpDeadline: file.dates.rsvpDeadline,
  monthBadge: file.dates.monthBadge,
  saveTheDateVideo: file.media.saveTheDateVideo,
  studio: file.studio,
  days: file.days.map((day) => ({
    id: day.id,
    code: day.code,
    startsAt: day.startsAt,
    hasSeating: day.hasSeating,
    confirmed: day.confirmed,
    image: day.image,
    label: day[locale].label,
    title: day[locale].title,
    description: day[locale].description,
    venue: day[locale].venue,
    address: day[locale].address,
    dress: day[locale].dress,
  })),
});
