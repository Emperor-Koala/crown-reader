import { z } from "zod/v4";

export const Book = z.object({
  created: z.iso.datetime({ offset: true }),
  deleted: z.boolean(),
  fileHash: z.string(),
  fileLastModified: z.iso.datetime({ offset: true }),
  id: z.string(),
  lastModified: z.iso.datetime({ offset: true }),
  libraryId: z.string(),
  media: z.object({
    comment: z.string(),
    epubDivinaCompatible: z.boolean(),
    epubIsKepub: z.boolean(),
    mediaProfile: z.string(),
    mediaType: z.string(),
    pagesCount: z.number().int(),
    status: z.string(),
  }),
  metadata: z.object({
    authors: z.array(
      z.object({
        name: z.string(),
        role: z.string(),
      }),
    ),
    created: z.iso.datetime({ offset: true }),
    isbn: z.string(),
    lastModified: z.iso.datetime({ offset: true }),
    links: z.array(
      z.object({
        label: z.string(),
        url: z.url(),
      }),
    ),
    number: z.string(),
    numberSort: z.number().int(),
    releaseDate: z
      .union([z.iso.date(), z.iso.datetime({ offset: true })])
      .nullable(),
    summary: z.string(),
    tags: z.array(z.string()),
    title: z.string(),
  }),
  name: z.string(),
  number: z.number().int(),
  oneshot: z.boolean(),
  readProgress: z
    .object({
      completed: z.boolean(),
      created: z.iso.datetime({ offset: true }),
      deviceId: z.string(),
      deviceName: z.string(),
      lastModified: z.iso.datetime({ offset: true }),
      page: z.number().int(),
      readDate: z.iso.datetime({ offset: true }),
    })
    .nullable(),
  seriesId: z.string(),
  seriesTitle: z.string(),
  size: z.string(),
  sizeBytes: z.number().int(),
  url: z.string(),
});
