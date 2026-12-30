# expressive-code-no-secrets

An [Expressive Code](https://expressive-code.com) plugin that hides API keys, tokens and private keys in your code blocks.

Keys get into docs when a command that worked is pasted into a page. With this plugin your readers see `********` instead, also when they press the copy button:

```sh
curl https://api.github.com/user -H "Authorization: Bearer ghp_********"
```

The build tells you where the key is, without printing it:

```
GitHub token hidden in code block 2 of src/content/docs/setup.md: ghp_******** - take it out of the file, and revoke it if it was real.
```

## Use

```sh
npm install expressive-code-no-secrets
```

Add it to `ec.config.mjs`:

```js
// in Starlight: '@astrojs/starlight/expressive-code'
import { defineEcConfig } from 'astro-expressive-code'
import { pluginNoSecrets } from 'expressive-code-no-secrets'

export default defineEcConfig({
  plugins: [pluginNoSecrets()],
})
```

Put it before your other plugins, so they don't get to see the key either. It works with Expressive Code 0.38 and up, in Astro, Starlight and anything else that uses `rehype-expressive-code`.

## Options

| Option | Default | |
| --- | --- | --- |
| `stopBuild` | `false` | `true` stops the build with an error instead of hiding the key. |
| `allow` | `[]` | Texts that look like a key and are not, such as the made-up token in your API reference. |

## What it finds

- Keys and tokens of AWS, GitHub, GitLab, npm, PyPI, RubyGems, Docker Hub, Google, OpenAI, Anthropic, Hugging Face, Groq, xAI, Perplexity, Replicate, NVIDIA, Stripe, Square, Shopify, Slack, Discord, Telegram, Twilio, SendGrid, Resend, Brevo, Mailgun, Mailchimp, DigitalOcean, Heroku, Databricks, Supabase, PlanetScale, Airtable, Notion, Linear, Figma, Atlassian, Postman, Grafana, Dynatrace, Sentry, New Relic, Terraform Cloud, Pulumi, Vault, Doppler, 1Password and age, and other keys that start with `sk-`
- Private keys, JSON Web Tokens that still work, bearer tokens, and passwords in URLs, `curl -u` and `Basic` headers
- Values that look random and follow a name like `API_KEY`, `clientSecret`, `X-API-Key` or `--token`

It looks at the code, titles, labels and whatever other plugins add to the block. Placeholders such as `sk-...`, `YOUR_API_KEY` and `AKIAIOSFODNN7EXAMPLE` stay as they are. In 151,143 code blocks from the docs of 27 open-source projects it hid 90 values, each a key, token or password written out in full.

## What it doesn't do

- It only covers code blocks. A key in your text or in inline code stays visible.
- The key stays in your repository. Use a scanner such as [gitleaks](https://github.com/gitleaks/gitleaks) there.
- It doesn't recognise a password that is an ordinary word.

Made by [Nodecode](https://nodecode.ai). MIT license.
