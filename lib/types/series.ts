import { z } from "zod/v4";

export const Series = z.object({
  booksCount: z.number().int(),
  booksInProgressCount: z.number().int(),
  booksMetadata: z.object({
    authors: z.array(
      z.object({
        name: z.string(),
        role: z.string(),
      }),
    ),
    created: z.iso.datetime(),
    lastModified: z.iso.datetime(),
    releaseDate: z.iso.date().nullable(),
    summary: z.string(),
    summaryNumber: z.string(),
    tags: z.array(z.string()),
  }),
  booksReadCount: z.number().int(),
  booksUnreadCount: z.number().int(),
  created: z.iso.datetime(),
  deleted: z.boolean(),
  fileLastModified: z.iso.datetime(),
  id: z.string(),
  lastModified: z.iso.datetime(),
  libraryId: z.string(),
  metadata: z.object({
    ageRating: z.nullable(z.number().int()),
    alternateTitles: z.array(
      z.object({
        label: z.string(),
        title: z.string(),
      }),
    ),
    created: z.iso.datetime(),
    genres: z.array(z.string()),
    language: z.string(),
    lastModified: z.iso.datetime(),
    links: z.array(
      z.object({
        label: z.string(),
        url: z.string().url(),
      }),
    ),
    publisher: z.string(),
    readingDirection: z.string(),
    sharingLabels: z.array(z.string()),
    status: z.string(),
    summary: z.string(),
    tags: z.array(z.string()),
    title: z.string(),
    titleSort: z.string(),
    totalBookCount: z.nullable(z.number().int()),
  }),
  name: z.string(),
  oneshot: z.boolean(),
  url: z.string(),
});
