import type { Locale } from "../i18n";

export const RESUME_DIR = "src/content/resume";

/** Separate from resume.ts so browser code can import it without pulling in node:fs. */
export function resumePdfPath(locale: Locale): string {
	return `/resume/resume-${locale}.pdf`;
}

/** The page scripts/build-resume.mjs prints to a PDF. */
export function resumePrintPath(locale: Locale): string {
	return `/${locale}/resume/print/`;
}
