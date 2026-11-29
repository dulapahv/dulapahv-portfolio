export const getMarkdownPath = (pathname: string): string =>
  `${pathname === "/" ? "" : pathname}/.md`;
