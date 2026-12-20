import type { DigestInput } from "./digest";

export const basicHeader = (credentials: string) =>
	`Authorization: Basic ${credentials}`;

const quoted = (value: string) => `"${value.replace(/[\\"]/g, "\\$&")}"`;

export const digestHeader = (input: DigestInput, response: string) =>
	[
		`Authorization: Digest username=${quoted(input.username)},`,
		`    realm=${quoted(input.realm)}, nonce=${quoted(input.nonce)},`,
		`    uri=${quoted(input.uri)}, nc=${input.nc}, cnonce=${quoted(input.cnonce)},`,
		`    qop=${input.qop}, response=${quoted(response)}`,
	].join("\n");
