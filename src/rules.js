// Each pattern keeps the part that says what it is and hides the rest: ghp_********
const rules = [
	['Private key', /(?<keep>-----BEGIN (?:[A-Z]+ )*PRIVATE KEY(?: BLOCK)?-----)(?<secret>[\s\S]{64,}?)(?=-----END)/g, false, isKeyBody],
	['AWS access key', /\b(?<keep>AKIA|ASIA)(?<secret>[A-Z2-7]{16})\b/g],
	['GitHub token', /\b(?<keep>gh[pousr]_|github_pat_)(?<secret>\w{36,255})\b/g],
	['GitLab token', /\b(?<keep>gl(?:pat|dt|rt|cbt|ptt|ft|agent|oas|soat)-)(?<secret>[\w-]{20,}(?:\.[\w.]+)?)/g],
	['npm token', /\b(?<keep>npm_)(?<secret>[A-Za-z0-9]{36})\b/g],
	['PyPI token', /\b(?<keep>pypi-)(?<secret>AgE[\w-]{50,})/g],
	['RubyGems key', /\b(?<keep>rubygems_)(?<secret>[a-f0-9]{48})\b/g],
	['Docker Hub token', /\b(?<keep>dckr_(?:pat|oat)_)(?<secret>[\w-]{27,})/g],
	['Anthropic key', /\b(?<keep>sk-ant-)(?<secret>[\w-]{40,})/g],
	['OpenAI key', /\b(?<keep>sk-(?:proj|svcacct|admin)-)(?<secret>[\w-]{40,})/g],
	['API key', /\b(?<keep>sk-(?:[a-z]{2,8}-(?:v\d-)?)?)(?<secret>[\w-]{20,})/g, true],
	['Stripe key', /\b(?<keep>[sr]k_live_)(?<secret>[A-Za-z0-9]{20,})\b/g],
	['Stripe webhook secret', /\b(?<keep>whsec_)(?<secret>[A-Za-z0-9+/]{32,}=*)/g],
	['Google API key', /\b(?<keep>AIza)(?<secret>[\w-]{35})(?![\w-])/g],
	['Google client secret', /\b(?<keep>GOCSPX-)(?<secret>[\w-]{28})(?![\w-])/g],
	['Google access token', /\b(?<keep>ya29\.)(?<secret>[\w-]{40,})/g],
	['Slack token', /\b(?<keep>xox[abeoprs]-|xapp-)(?<secret>\d[\w-]{28,})/g],
	['Slack webhook', /(?<keep>hooks\.slack\.com\/(?:services|workflows)\/)(?<secret>[A-Z0-9]{8,}\/[A-Z0-9]{8,}\/\w{20,})/g],
	['Discord webhook', /(?<keep>discord(?:app)?\.com\/api\/webhooks\/\d{17,20}\/)(?<secret>[\w-]{60,})/g],
	['Discord bot token', /\b(?<keep>)(?<secret>[MNO][\w-]{23,27}\.[\w-]{6}\.[\w-]{27,})(?![\w-])/g],
	['Telegram bot token', /\b(?<keep>\d{8,10}:)(?<secret>AA[\w-]{33})(?![\w-])/g],
	['Hugging Face token', /\b(?<keep>hf_)(?<secret>[A-Za-z]{34})\b/g],
	['Groq key', /\b(?<keep>gsk_)(?<secret>[A-Za-z0-9]{52})\b/g],
	['xAI key', /\b(?<keep>xai-)(?<secret>[A-Za-z0-9]{80})\b/g],
	['Perplexity key', /\b(?<keep>pplx-)(?<secret>[A-Za-z0-9]{48})\b/g],
	['Replicate token', /\b(?<keep>r8_)(?<secret>[A-Za-z0-9]{37})\b/g],
	['SendGrid key', /\b(?<keep>SG\.)(?<secret>[\w-]{22}\.[\w-]{43})(?![\w-])/g],
	['Mailgun key', /\b(?<keep>key-)(?<secret>[a-f0-9]{32})\b/g],
	['Mailchimp key', /\b(?<keep>)(?<secret>[a-f0-9]{32}-us\d{1,2})\b/g],
	['Twilio key', /\b(?<keep>SK)(?<secret>[a-f0-9]{32})\b/g],
	['Shopify token', /\b(?<keep>shp(?:at|ca|pa|ss)_)(?<secret>[a-fA-F0-9]{32})\b/g],
	['Square token', /\b(?<keep>sq0(?:atp|csp)-)(?<secret>[\w-]{22,43})(?![\w-])/g],
	['DigitalOcean token', /\b(?<keep>do[opr]_v1_)(?<secret>[a-f0-9]{64})\b/g],
	['Databricks token', /\b(?<keep>dapi)(?<secret>[a-f0-9]{32})\b/g],
	['Linear key', /\b(?<keep>lin_(?:api|oauth)_)(?<secret>[A-Za-z0-9]{40,})\b/g],
	['Notion token', /\b(?<keep>secret_|ntn_)(?<secret>[A-Za-z0-9]{43,46})\b/g],
	['Supabase key', /\b(?<keep>sbp_|sb_secret_)(?<secret>[\w-]{31,40})(?![\w-])/g],
	['Airtable token', /\b(?<keep>pat)(?<secret>[A-Za-z0-9]{14}\.[a-f0-9]{64})\b/g],
	['Figma token', /\b(?<keep>fig[du]_)(?<secret>[\w-]{40,})(?![\w-])/g],
	['Grafana token', /\b(?<keep>gl(?:sa|c)_)(?<secret>[A-Za-z0-9+/]{32,}(?:_[a-f0-9]{8}|={0,3}))/g],
	['New Relic key', /\b(?<keep>NRAK-)(?<secret>[A-Z0-9]{27})\b/g],
	['Sentry token', /\b(?<keep>sntry[su]_)(?<secret>[\w+/=-]{64,})/g],
	['Atlassian token', /\b(?<keep>ATATT3)(?<secret>[\w=-]{100,})/g],
	['Vault token', /\b(?<keep>hv[sb]\.)(?<secret>[\w-]{90,300})(?![\w-])/g],
	['Terraform Cloud token', /\b(?<keep>)(?<secret>[A-Za-z0-9]{14}\.atlasv1\.[\w=-]{60,70})(?![\w-])/g],
	['Postman key', /\b(?<keep>PMAK-)(?<secret>[a-f0-9]{24}-[a-f0-9]{34})\b/g],
	['Pulumi token', /\b(?<keep>pul-)(?<secret>[a-f0-9]{40})\b/g],
	['Doppler token', /\b(?<keep>dp\.[a-z]{2,5}\.)(?<secret>(?:[\w-]{2,35}\.)?[A-Za-z0-9]{40,44})\b/g],
	['PlanetScale token', /\b(?<keep>pscale_(?:tkn|oauth|pw)_)(?<secret>[\w=.-]{32,64})(?![\w-])/g],
	['Brevo key', /\b(?<keep>xkeysib-)(?<secret>[a-f0-9]{64}-[A-Za-z0-9]{16})\b/g],
	['Heroku key', /\b(?<keep>HRKU-)(?<secret>AA[\w-]{58})(?![\w-])/g],
	['Dynatrace token', /\b(?<keep>dt0c01\.)(?<secret>[A-Z0-9]{24}\.[A-Z0-9]{64})\b/g],
	['1Password token', /\b(?<keep>ops_)(?<secret>eyJ[\w+/-]{250,}={0,3})/g],
	['age key', /\b(?<keep>AGE-SECRET-KEY-1)(?<secret>[02-9AC-HJ-NP-Z]{58})\b/g],
	['NVIDIA key', /\b(?<keep>nvapi-)(?<secret>[\w-]{60,70})(?![\w-])/g],
	['Resend key', /\b(?<keep>re_)(?<secret>[A-Za-z0-9]{8}_[A-Za-z0-9]{24})\b/g],
	['JSON Web Token', /\b(?<keep>)(?<secret>eyJ[\w-]{10,}\.eyJ[\w-]{10,}\.[\w-]{20,})(?![\w-])/g, false, isLiveJWT],
	['Password in a URL', /\b(?<keep>[a-z][a-z\d+.-]{1,20}:\/\/[^\s/:@"'`<>]*:)(?<secret>[^\s/@"'`<>${}]{12,})(?=@[^\s/"'`]+)/gi, true],
	['Password', /(?<=\s)(?<keep>(?:-u|--user)\s+["']?[^\s:"'`]{1,100}:)(?<secret>[^\s:"'`<>${}]{16,})/g, true],
	['Bearer token', /\b(?<keep>(?:Bearer|Token)\s+)(?!eyJ)(?<secret>[\w.~+/-]{20,}=*)/g, true],
	['Basic credentials', /\b(?<keep>Basic\s+)(?<secret>[A-Za-z\d+/]{16,}={0,2})(?![\w+/])/g, true, isRealLogin],
	['Secret', /\b(?<keep>[\w-]{0,50}(?:(?:API|ACCESS|ACCOUNT|PRIVATE|SIGNING|ENCRYPTION|STREAM)[_-]?KEY|SECRET(?:[_-]?KEY(?:[_-]?BASE)?)?|TOKEN|PASSWORD|CREDENTIAL)["']?\s*[=:]\s*["'`]?)(?!eyJ|pk_|0x[a-f\d]{40}\b)(?<secret>[\w+/-]{20,}=*)(?![\w.(])/gi, true],
	['Secret', /(?<keep>--(?:[a-z]+-){0,3}(?:api-?key|access-?key|secret|token|password)\s+["']?)(?!eyJ)(?<secret>[\w+/-]{20,}=*)(?![\w.(])/gi, true]
];

const placeholder = /example|sample|placeholder|dummy|your|change_?me|redacted|replace|insert|abcdef|12345|98765|\.\.|(.)\1{4}/i;
const constantName = /^[A-Z\d]+(?:_[A-Z\d]+)+$/;

/** Tells a key from text that only has the shape of one. `strict` also asks for the jumble of letters and digits that names and words don't have. */
export function looksReal(value, strict = false) {
	if (placeholder.test(value) || constantName.test(value) || new Set(value).size < 8) { return false; }
	if (!strict) { return true; }
	const chars = value.replace(/[^a-z\d]/gi, '');
	const share = pattern => (chars.match(pattern) ?? []).length / chars.length;
	const digitChanges = share(/\d(?=[a-z])|[a-z](?=\d)/gi);
	const caseChanges = share(/[a-z](?=[A-Z])|[A-Z](?=[a-z])/g);
	return chars.length >= 12 && /\d/.test(chars) && (digitChanges >= 0.12 || digitChanges + caseChanges >= 0.4);
}

function isKeyBody(body) {
	return /[A-Za-z\d+/]{40}/.test(body) && !/\.{3}|…|[<>[\]]/.test(body) && new Set(body).size > 20;
}

// Tokens that have run out, Supabase's public key and the sample from jwt.io do no harm.
function isLiveJWT(token) {
	try {
		const [head, body] = token.split('.', 2).map(part => JSON.parse(decode(part)));
		return Boolean(head.alg) && !(body.exp < Date.now() / 1000) && body.role !== 'anon' && body.sub !== '1234567890';
	} catch {
		return false;
	}
}

// The name or the password has to be a key. `user:password` and the like are examples.
function isRealLogin(credentials) {
	try {
		return /^[\x20-\x7E]*:[\x20-\x7E]*$/.test(decode(credentials)) && decode(credentials).split(':').some(part => part.length >= 16 && looksReal(part, true));
	} catch {
		return false;
	}
}

function decode(base64) {
	return atob(base64.replaceAll('-', '+').replaceAll('_', '/'));
}

export const mask = '********';

/**
 * Finds the secrets in a text, in order. `start` and `end` are the part to hide, `shown` is what can go in a log.
 *
 * @param {string} text
 * @param {string[]} allowed Texts that aren't secrets
 */
export function findSecrets(text, allowed) {
	const found = [];
	if (text.length < 20) { return found; }
	for (const [kind, pattern, strict, isReal = looksReal] of rules) {
		for (const {0: match, index, groups: {keep, secret}} of text.matchAll(pattern)) {
			const start = index + keep.length;
			const end = start + secret.length;
			if (found.some(other => start < other.end && end > other.start)) { continue; }
			if (allowed.some(text => text && (match.includes(text) || text.includes(match)))) { continue; }
			if (!isReal(secret, strict)) { continue; }
			const label = kind === 'Private key' ? '' : keep.replace(/\s+/g, ' ').replace(/["'`]$/, '');
			found.push({kind, shown: label + mask, start, end});
		}
	}
	return found.sort((a, b) => a.start - b.start);
}
