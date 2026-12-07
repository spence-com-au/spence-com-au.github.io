import { includeIgnoreFile } from 'eslint/config';

const { ignores = [] } = includeIgnoreFile(`${import.meta.dirname}/../.gitignore`);

/**
 * `.gitignore`'s patterns as ESLint parses them, for the tools that can't be pointed at an ignore file. Any of them may
 * name a directory, with a trailing slash or without one, and the globs those tools match a file against read such a
 * pattern as that path alone, so each also covers everything under its path.
 */
export const IGNORED = ignores.flatMap((pattern) => {
  const path = pattern.replace(/\/$/, '');

  return [path, `${path}/**`];
});
