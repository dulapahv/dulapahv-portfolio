// @vitest-environment node
import { codeToHtml } from "shiki";
import { describe, expect, it } from "vitest";

import { CODE_THEME, getCodeTransformers } from "./code-highlighting";

const TOKEN_REGEX = /<span(?<attributes>[^>]*)>[^<]+<\/span>/gu;
const INLINE_COLOR_REGEX = /style="[^"]*color:#/u;

describe("code highlighting", () => {
  it("keeps every token's colour on the token itself", async () => {
    const html = await codeToHtml(
      "export const answer = (name: string) => name.length + 42;",
      { lang: "ts", theme: CODE_THEME, transformers: getCodeTransformers() }
    );
    const tokens = [...html.matchAll(TOKEN_REGEX)].map(
      (match) => match.groups?.attributes
    );

    expect(tokens.length).toBeGreaterThan(5);
    for (const attributes of tokens) {
      expect(attributes).toMatch(INLINE_COLOR_REGEX);
    }
  });
});
