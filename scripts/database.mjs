import path from "node:path";

export const databaseUrl = (process.env.DATABASE_URL ||=
  "file:../storage/sgdj.db");

export function localDatabaseFile(url) {
  const [fileUrl] = url.split("?", 1);
  if (!fileUrl.startsWith("file:") || fileUrl.length === 5)
    throw new Error("Este protótipo utiliza exclusivamente SQLite local.");

  return path.resolve("prisma", fileUrl.slice(5));
}
