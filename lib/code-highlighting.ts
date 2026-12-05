import { transformerColorizedBrackets } from "@shikijs/colorized-brackets";
import {
  transformerNotationDiff,
  transformerNotationErrorLevel,
  transformerNotationWordHighlight,
  transformerRenderIndentGuides,
} from "@shikijs/transformers";
import type { ShikiTransformer } from "shiki";

export const CODE_THEME = "plastic";

export const getCodeTransformers = (): ShikiTransformer[] => [
  transformerNotationDiff(),
  transformerNotationWordHighlight(),
  transformerNotationErrorLevel(),
  transformerColorizedBrackets(),
  transformerRenderIndentGuides(),
];
