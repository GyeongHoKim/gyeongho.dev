const SHIFTS = [
	7, 12, 17, 22, 7, 12, 17, 22, 7, 12, 17, 22, 7, 12, 17, 22, 5, 9, 14, 20, 5,
	9, 14, 20, 5, 9, 14, 20, 5, 9, 14, 20, 4, 11, 16, 23, 4, 11, 16, 23, 4, 11,
	16, 23, 4, 11, 16, 23, 6, 10, 15, 21, 6, 10, 15, 21, 6, 10, 15, 21, 6, 10, 15,
	21,
];
const K = Array.from(
	{ length: 64 },
	(_, i) => Math.floor(Math.abs(Math.sin(i + 1)) * 2 ** 32) >>> 0,
);

/** MD5 of the UTF-8 bytes of `text`, as lowercase hex. Web Crypto has no MD5. */
export function md5(text: string): string {
	const bytes = new TextEncoder().encode(text);
	const length = ((bytes.length + 8) >>> 6) * 64 + 64;
	const buffer = new Uint8Array(length);
	buffer.set(bytes);
	buffer[bytes.length] = 0x80;
	const view = new DataView(buffer.buffer);
	const bits = bytes.length * 8;
	view.setUint32(length - 8, bits >>> 0, true);
	view.setUint32(length - 4, Math.floor(bits / 2 ** 32), true);

	let a0 = 0x67452301;
	let b0 = 0xefcdab89;
	let c0 = 0x98badcfe;
	let d0 = 0x10325476;
	for (let offset = 0; offset < length; offset += 64) {
		let a = a0;
		let b = b0;
		let c = c0;
		let d = d0;
		for (let i = 0; i < 64; i++) {
			let f: number;
			let g: number;
			if (i < 16) {
				f = (b & c) | (~b & d);
				g = i;
			} else if (i < 32) {
				f = (d & b) | (~d & c);
				g = (5 * i + 1) % 16;
			} else if (i < 48) {
				f = b ^ c ^ d;
				g = (3 * i + 5) % 16;
			} else {
				f = c ^ (b | ~d);
				g = (7 * i) % 16;
			}
			const sum = (a + f + K[i] + view.getUint32(offset + g * 4, true)) >>> 0;
			a = d;
			d = c;
			c = b;
			b = (b + ((sum << SHIFTS[i]) | (sum >>> (32 - SHIFTS[i])))) >>> 0;
		}
		a0 = (a0 + a) >>> 0;
		b0 = (b0 + b) >>> 0;
		c0 = (c0 + c) >>> 0;
		d0 = (d0 + d) >>> 0;
	}
	const out = new DataView(new ArrayBuffer(16));
	[a0, b0, c0, d0].forEach((word, i) => {
		out.setUint32(i * 4, word, true);
	});
	return Array.from(new Uint8Array(out.buffer), (byte) =>
		byte.toString(16).padStart(2, "0"),
	).join("");
}

export type DigestAlgorithm = "MD5" | "SHA-256";

async function hash(algorithm: DigestAlgorithm, text: string): Promise<string> {
	if (algorithm === "MD5") return md5(text);
	const bytes = await crypto.subtle.digest(
		"SHA-256",
		new TextEncoder().encode(text),
	);
	return Array.from(new Uint8Array(bytes), (byte) =>
		byte.toString(16).padStart(2, "0"),
	).join("");
}

export interface DigestInput {
	username: string;
	realm: string;
	password: string;
	method: string;
	uri: string;
	nonce: string;
	nc: string;
	cnonce: string;
	qop: string;
}

export interface DigestOutput {
	ha1: string;
	ha2: string;
	response: string;
}

/** The `response` of a Digest `Authorization` header with `qop=auth` (RFC 7616 §3.4.1). */
export async function digestResponse(
	input: DigestInput,
	algorithm: DigestAlgorithm,
): Promise<DigestOutput> {
	const ha1 = await hash(
		algorithm,
		`${input.username}:${input.realm}:${input.password}`,
	);
	const ha2 = await hash(algorithm, `${input.method}:${input.uri}`);
	const response = await hash(
		algorithm,
		`${ha1}:${input.nonce}:${input.nc}:${input.cnonce}:${input.qop}:${ha2}`,
	);
	return { ha1, ha2, response };
}

/** The worked example of RFC 7616 §3.9.1, so a reader can check the numbers. */
export const RFC_EXAMPLE: DigestInput = {
	username: "Mufasa",
	realm: "http-auth@example.org",
	password: "Circle of Life",
	method: "GET",
	uri: "/dir/index.html",
	nonce: "7ypf/xlj9XXwfDPEoM4URrv/xwf94BcCAzFZH4GiTo0v",
	nc: "00000001",
	cnonce: "f2/wE4q74E6zIJEtWaHKaf5wv/H5QzzpXusqGemxURZJ",
	qop: "auth",
};

/** The credentials of a Basic `Authorization` header: Base64 of UTF-8 `user:pass` (RFC 7617 §2.1). */
export function basicCredentials(username: string, password: string): string {
	const bytes = new TextEncoder().encode(`${username}:${password}`);
	return btoa(Array.from(bytes, (byte) => String.fromCharCode(byte)).join(""));
}

/** Reads Basic credentials back, which is all an eavesdropper has to do. */
export function decodeBasicCredentials(credentials: string): string {
	const binary = atob(credentials);
	return new TextDecoder().decode(
		Uint8Array.from(binary, (char) => char.charCodeAt(0)),
	);
}
