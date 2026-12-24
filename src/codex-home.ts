import fs from "node:fs";
import path from "node:path";

function isStrictlyInside(root: string, target: string): boolean {
  const relative = path.relative(root, target);
  return (
    relative !== "" &&
    relative !== ".." &&
    !relative.startsWith(`..${path.sep}`) &&
    !path.isAbsolute(relative)
  );
}

/**
 * Orca gives each Codex account its own CODEX_HOME and links shared directories
 * back to ~/.codex. True only when the home has top-level links and every one of
 * them resolves inside ~/.codex; a dangling link or one that leaves it is false.
 */
export function codexHomeLinksIntoSharedHome(context: {
  home: string;
  codexHome: string | undefined;
}): boolean {
  if (!context.codexHome) return false;
  const codexHome = context.codexHome;

  try {
    const sharedHome = fs.realpathSync(path.join(context.home, ".codex"));
    const links = fs
      .readdirSync(codexHome, { withFileTypes: true })
      .filter((entry) => entry.isSymbolicLink());

    return (
      links.length > 0 &&
      links.every((link) =>
        isStrictlyInside(
          sharedHome,
          fs.realpathSync(path.join(codexHome, link.name)),
        ),
      )
    );
  } catch {
    return false;
  }
}
