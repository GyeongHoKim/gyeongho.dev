import { DEFAULT_LOCALE, isLocale, type Locale } from "../../../i18n";

const STRINGS = {
	ko: {
		handshake: {
			label: "Digest 인증 요청 흐름",
			client: "브라우저",
			server: "서버",
			prev: "이전",
			next: "다음",
			steps: [
				{
					title: "인증 정보 없이 요청한다",
					note: "브라우저는 아직 nonce를 모른다. 그래서 Authorization 헤더 없이 보낸다.",
				},
				{
					title: "401과 함께 nonce를 받는다",
					note: "서버는 거절하면서 이번에 쓸 nonce를 같이 준다. 브라우저는 이 응답을 보고 로그인 창을 띄운다.",
				},
				{
					title: "response를 계산해서 다시 보낸다",
					note: "비밀번호는 보내지 않는다. 비밀번호와 nonce로 계산한 response만 보낸다.",
				},
				{
					title: "서버가 같은 계산으로 검증한다",
					note: "서버도 저장해 둔 HA1과 nonce로 response를 계산해서 비교한다. 같으면 200이다.",
				},
			],
		},
		calculator: {
			label: "Digest response 계산기",
			algorithm: "해시 알고리즘",
			username: "username",
			password: "password",
			uri: "uri",
			nonce: "nonce (서버가 준 값)",
			newNonce: "서버가 nonce를 새로 발급",
		},
		eavesdrop: {
			label: "패킷을 가로챈 사람이 보는 것",
			username: "username",
			password: "password",
			basic: "Basic",
			digest: "Digest",
			decoded: "Base64를 풀면",
			basicNote: "디코딩 한 번이면 비밀번호가 그대로 나온다.",
			digestNote:
				"보이는 건 해시뿐이다. nonce가 바뀌면 이 response는 다시 쓸 수 없다.",
		},
		storm: {
			label: "버튼 한 번에 요청이 세 개 나갈 때",
			digest: "Digest",
			token: "JWT",
			play: "버튼 누르기",
			replay: "다시 누르기",
			button: "카메라 목록 새로고침",
			dialogTitle: "로그인",
			dialogBody: "이 사이트에 로그인해야 합니다",
			prompts: (count: number) => `로그인 창 ${count}번`,
			requests: ["GET /cameras", "GET /events", "GET /status"],
			unauthorized: "401 · 새 nonce",
			ok: "200",
			digestSummary:
				"Digest: 세 요청이 각각 401을 받고, 그때마다 로그인 창이 뜬다.",
			tokenSummary:
				"JWT: 세 요청 모두 Authorization: Bearer 헤더를 들고 가서 바로 200을 받는다.",
		},
	},
	en: {
		handshake: {
			label: "How a Digest request goes",
			client: "Browser",
			server: "Server",
			prev: "Back",
			next: "Next",
			steps: [
				{
					title: "Ask without credentials",
					note: "The browser has no nonce yet, so it sends no Authorization header.",
				},
				{
					title: "Get a 401 and a nonce",
					note: "The server refuses and hands over the nonce to use. This response is what makes the browser open its login dialog.",
				},
				{
					title: "Send back a computed response",
					note: "The password never goes over the wire. Only a response computed from the password and the nonce does.",
				},
				{
					title: "The server runs the same math",
					note: "The server computes the response from its stored HA1 and the nonce and compares. If they match, it answers 200.",
				},
			],
		},
		calculator: {
			label: "Digest response calculator",
			algorithm: "Hash algorithm",
			username: "username",
			password: "password",
			uri: "uri",
			nonce: "nonce (from the server)",
			newNonce: "Server issues a new nonce",
		},
		eavesdrop: {
			label: "What an eavesdropper sees",
			username: "username",
			password: "password",
			basic: "Basic",
			digest: "Digest",
			decoded: "Base64-decoded",
			basicNote: "One decode and the password is right there.",
			digestNote:
				"Only a hash shows. Once the nonce changes, this response can't be reused.",
		},
		storm: {
			label: "One click, three requests",
			digest: "Digest",
			token: "JWT",
			play: "Click the button",
			replay: "Click again",
			button: "Refresh cameras",
			dialogTitle: "Sign in",
			dialogBody: "This site is asking you to sign in",
			prompts: (count: number) =>
				count === 1 ? "1 login dialog" : `${count} login dialogs`,
			requests: ["GET /cameras", "GET /events", "GET /status"],
			unauthorized: "401 · new nonce",
			ok: "200",
			digestSummary:
				"Digest: each of the three requests gets a 401, and each 401 opens the login dialog.",
			tokenSummary:
				"JWT: all three requests carry an Authorization: Bearer header and get a 200 right away.",
		},
	},
} as const;

export type JwtTokenStrings = (typeof STRINGS)[Locale];

/** The post's components render inside /[lang]/blog/[slug], so the route says the language. */
export function stringsFor(lang: string | undefined): JwtTokenStrings {
	return STRINGS[lang !== undefined && isLocale(lang) ? lang : DEFAULT_LOCALE];
}
