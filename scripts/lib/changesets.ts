import { readdir, readFile } from "node:fs/promises";
import path from "node:path";

const changesetDir = ".changeset";

/**
 * Read all the changesets.
 */
export async function readAllNewChangsets() {
  const allChangesetNames = (await readdir(changesetDir))
    .filter((file) => file.endsWith(".md"))
    .map((file) => file.slice(0, -3));

  const changesets = [];

  for (const newChangeSetName of allChangesetNames) {
    const changesetFilePath = path.join(changesetDir, `${newChangeSetName}.md`);

    const changesetContent = await readFile(changesetFilePath, "utf-8");

    const { content, frontMatter } = parseFrontMatter(changesetContent);

    changesets.push({
      frontMatter,
      content,
      path: changesetFilePath,
    });
  }

  return changesets;
}

export function parseFrontMatter(markdown: string) {
  const match = markdown.match(/^---\n([\s\S]*?)\n---\n([\s\S]*)$/);
  if (!match) {
    return { frontMatter: null, content: markdown };
  }

  return {
    frontMatter: match[1],
    content: match[2],
  };
}

const DOCS_URL_PATTERN =
  /^\s*#\s*docs:\s*(https?:\/\/github\.com\/NomicFoundation\/hardhat-website\/pull\/\d+)/i;

export function extractDocsUrlsFromFrontMatter(frontMatter: null | string) {
  if (frontMatter === null) return [];
  const urls = [];
  for (const line of frontMatter.split("\n")) {
    const match = line.match(DOCS_URL_PATTERN);
    if (match !== null) urls.push(match[1]);
  }
  return urls;
}
