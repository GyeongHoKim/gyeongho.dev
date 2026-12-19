import type { Locale } from "../i18n";

/** Separate from resume.ts so browser code can import it without pulling in node:fs. */
export function resumePdfPath(locale: Locale): string {
	return `/resume/resume-${locale}.pdf`;
}
