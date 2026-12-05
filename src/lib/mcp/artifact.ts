export function artifactMetadata(value: unknown) {
  if (!value || typeof value !== "object" || Array.isArray(value)) {
    return { summary: null as string | null, files: [] as string[] };
  }
  const artifact = value as Record<string, unknown>;
  const summary = typeof artifact.summary === "string" ? artifact.summary : null;
  const files = Array.isArray(artifact.files)
    ? artifact.files.flatMap((file) => {
        if (!file || typeof file !== "object" || Array.isArray(file)) return [];
        const path = (file as Record<string, unknown>).path;
        return typeof path === "string" ? [path] : [];
      })
    : [];
  return { summary, files };
}

export function artifactFile(value: unknown, requestedPath: string) {
  if (!value || typeof value !== "object" || Array.isArray(value)) return null;
  const files = (value as Record<string, unknown>).files;
  if (!Array.isArray(files)) return null;
  const matches = files.flatMap((file) => {
    if (!file || typeof file !== "object" || Array.isArray(file)) return [];
    const candidate = file as Record<string, unknown>;
    return candidate.path === requestedPath && typeof candidate.content === "string"
      ? [{ path: requestedPath, content: candidate.content }]
      : [];
  });
  return matches.length === 1 ? matches[0] : null;
}
