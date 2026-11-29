export function textResponse(content: string): Response {
  return new Response(content.trim(), {
    headers: { "Content-Type": "text/plain; charset=utf-8" },
  });
}

// Not trimmed: the agent skills index publishes a digest of these exact bytes.
export function markdownResponse(content: string): Response {
  return new Response(content, {
    headers: { "Content-Type": "text/markdown; charset=utf-8" },
  });
}
