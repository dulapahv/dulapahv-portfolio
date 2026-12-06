import { Archivo, Geist_Mono, IBM_Plex_Sans } from "next/font/google";

// Defined once for the root layout and global-error: calling a font function in
// both makes a second copy of the font CSS that every page preloads but never uses.

export const archivo = Archivo({
  subsets: ["latin"],
  weight: "variable",
  variable: "--font-archivo",
});

// Only code and a few labels use it, mostly below the fold, so it isn't preloaded.
export const geistMono = Geist_Mono({
  subsets: ["latin"],
  weight: "400",
  variable: "--font-geist-mono",
  preload: false,
});

export const ibmPlexSans = IBM_Plex_Sans({
  subsets: ["latin"],
  weight: "variable",
});
