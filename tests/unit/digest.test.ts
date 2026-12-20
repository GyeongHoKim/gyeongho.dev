import { expect, it } from "vitest";
import {
	basicCredentials,
	decodeBasicCredentials,
	digestResponse,
	md5,
	RFC_EXAMPLE,
} from "../../src/components/posts/jwt-token/digest";

it("hashes like MD5 across block boundaries and UTF-8 input", () => {
	expect(md5("")).toBe("d41d8cd98f00b204e9800998ecf8427e");
	expect(md5("The quick brown fox jumps over the lazy dog")).toBe(
		"9e107d9d372bb6826bd81d3542a419d6",
	);
	expect(md5("a".repeat(55))).toBe("ef1772b6dff9a122358552954ad0df65");
	expect(md5("a".repeat(56))).toBe("3b0c8ac703f828b04c6c197006d17218");
	expect(md5("a".repeat(64))).toBe("014842d480b571495a4a0363793f7367");
	expect(md5("가")).toBe("c0c6e70680bf5a0abf36c4a5b1f3a1b2");
});

it("computes the responses of the RFC 7616 example", async () => {
	expect((await digestResponse(RFC_EXAMPLE, "MD5")).response).toBe(
		"8ca523f5e9506fed4657c9700eebdbec",
	);
	expect((await digestResponse(RFC_EXAMPLE, "SHA-256")).response).toBe(
		"753927fa0e85d155564e2e272a28d1802ca10daf4496794697cf8db5856cb6c1",
	);
});

it("encodes Basic credentials as RFC 7617 does, UTF-8 included", () => {
	expect(basicCredentials("Aladdin", "open sesame")).toBe(
		"QWxhZGRpbjpvcGVuIHNlc2FtZQ==",
	);
	expect(basicCredentials("test", "123£")).toBe("dGVzdDoxMjPCow==");
	expect(decodeBasicCredentials("dGVzdDoxMjPCow==")).toBe("test:123£");
});
