import { z } from "astro/zod";

/** The header of a résumé. Everything below it is the markdown body. */
export const resumeSchema = z.object({
	/** Title of the PDF document. */
	title: z.string(),
	name: z.string(),
	altName: z.string().optional(),
	headline: z.string(),
	contacts: z.array(z.string()),
});
