import assert from 'node:assert/strict';
import {join} from 'node:path';
import {test} from 'node:test';
import {pluginCollapsibleSections} from '@expressive-code/plugin-collapsible-sections';
import {pluginLineNumbers} from '@expressive-code/plugin-line-numbers';
import {ExpressiveCode} from 'expressive-code';
import {toHtml} from 'expressive-code/hast';
import rehypeExpressiveCode from 'rehype-expressive-code';
import {pluginNoSecrets} from '../src/index.js';
import {harmless, real} from './keys.js';

async function render(input, options, plugins = [pluginNoSecrets(options)]) {
	const log = [];
	const logger = {label: 'test', warn: text => log.push(text), error() {}};
	const ec = new ExpressiveCode({plugins, logger});
	const block = typeof input === 'string' ? {code: input, language: 'js'} : input;
	const {renderedGroupAst} = await ec.render(block);
	const html = toHtml(renderedGroupAst);
	const text = [...lines(renderedGroupAst)].map(line => textOf(line).replace(/\n$/, '')).join('\n');
	const copied = /data-code="([^"]*)"/.exec(html)?.[1].replaceAll('\x7F', '\n').replace(/&#x([\dA-F]+);/g, (_, hex) => String.fromCodePoint(Number.parseInt(hex, 16)));
	return {html, text, copied, log};
}

function * lines(node) {
	if (node.properties?.className?.includes('code')) { yield node; }
	for (const child of node.children ?? []) { yield * lines(child); }
}

const textOf = node => node.value ?? node.children?.map(textOf).join('') ?? '';

// Every piece of a key that is long enough to matter
function pieces(key) {
	if (key.includes('PRIVATE KEY')) { return key.trim().split('\n').slice(1, -1); }
	const longest = key.split(/[^\w+/=.-]/).sort((a, b) => b.length - a.length)[0];
	return [longest, longest.slice(-12)];
}

function assertGone(key, ...texts) {
	for (const text of texts) {
		for (const piece of pieces(key)) { assert.ok(!text.includes(piece), `${piece} is in ${text}`); }
	}
}

for (const [name, key] of Object.entries(real)) {
	test(`hides ${name} in the code, the copy button and the log`, async () => {
		for (const [language, code] of [
			['js', `const a = 1;\nconst key = \`${key}\`;\nrun(key);`],
			['sh', `setup\nexport KEY='${key}'\nrun`],
			['json', JSON.stringify({a: 1, value: key}, null, 2)],
			['ansi', `\u001B[32m${key}\u001B[0m\ndone`],
			['txt', `x ${key} y`]
		]) {
			const {html, text, copied, log} = await render({code, language});
			assertGone(key, html, text, copied, log.join('\n'));
			assert.match(text, /\*{8}/);
			assert.equal(copied, text);
			assert.equal(text.split('\n').length, code.split('\n').length, 'no line is lost');
			assert.equal(log.length, 1, log.join('\n'));
		}
	});
}

test('changes nothing else', async () => {
	for (const code of [...harmless, harmless.join('\n'), '', '\n\n', '  indented\n\ttabs\n']) {
		const block = {code, language: 'ts', meta: 'title="a.ts" {1} "token" ins="key"'};
		assert.equal((await render(block)).html, (await render(block, {}, [])).html);
	}
});

test('keeps markers, line numbers and collapsed lines where they are', async () => {
	const block = {code: `const key = \`${real.rsa}\`;\nconst token = "${real.github}"; const next = 1;\nlast();`, language: 'js', meta: `{${real.rsa.split('\n').length + 1}} "next" collapse={3-5}`};
	const plugins = [pluginLineNumbers(), pluginCollapsibleSections()];
	const {html, text} = await render(block, {}, [pluginNoSecrets(), ...plugins]);
	const {html: plain} = await render(block, {}, plugins);
	assertGone(real.rsa, html);
	assertGone(real.github, html);
	assert.match(text, /const token = "ghp_\*{8}"; const next = 1;/);
	for (const pattern of [/class="ln"/g, /class="ec-line[^"]*"/g, /<mark>[^]*?<\/mark>/g, /<details/g]) {
		assert.deepEqual(html.match(pattern), plain.match(pattern));
	}
});

test('hides keys in titles and labels', async () => {
	for (const block of [
		{code: 'run', language: 'sh', meta: `title="login ${real.github}"`},
		{code: 'run', language: 'sh', props: {title: real.github}},
		{code: `// src/${real.github}.js\nrun()`, language: 'js'},
		{code: 'run()\nstop()', language: 'js', meta: `{"${real.github}":1}`}
	]) {
		assert.ok((await render(block, {}, [])).html.includes(real.github));
		const {html, log} = await render(block);
		assertGone(real.github, html, log.join('\n'));
		assert.equal(log.length, 1);
	}
});

test('hides keys that other plugins add', async () => {
	const adds = {
		name: 'Adds',
		hooks: {
			preprocessCode({codeBlock}) { codeBlock.insertLine(1, `// ${real.stripe}`); },
			postprocessRenderedBlock({renderData}) {
				renderData.blockAst.properties['data-note'] = real.gitlab;
				renderData.blockAst.children.push({type: 'text', value: real.npm});
			}
		}
	};
	for (const plugins of [[pluginNoSecrets(), adds], [adds, pluginNoSecrets()]]) {
		const {html, log} = await render(`run('${real.github}')`, {}, plugins);
		for (const key of [real.stripe, real.gitlab, real.npm, real.github]) { assertGone(key, html, log.join('\n')); }
		assert.equal(log.length, 4);
	}
});

test('gives other plugins the code without the key', async () => {
	let seen;
	const reads = {name: 'Reads', hooks: {preprocessCode({codeBlock}) { seen = codeBlock.code; }}};
	await render(`run('${real.github}')`, {}, [pluginNoSecrets(), reads]);
	assert.equal(seen, 'run(\'ghp_********\')');
});

test('hides several keys on one line', async () => {
	const {text, log} = await render(`f('${real.github}', '${real.stripe}', '${real.github}')`);
	assert.equal(text, 'f(\'ghp_********\', \'sk_live_********\', \'ghp_********\')');
	assert.equal(log.length, 2);
});

test('leaves allowed texts alone', async () => {
	const code = `f('${real.github}', '${real.stripe}')`;
	assert.equal((await render(code, {allow: [real.github]})).text, `f('${real.github}', 'sk_live_********')`);
	assert.equal((await render(code, {allow: [real.github, real.stripe], stopBuild: true})).text, code);
});

test('stops the build if you want', async () => {
	const code = `f('${real.github}', '${real.stripe}')`;
	await assert.rejects(render(code, {stopBuild: true}), ({message}) => {
		assertGone(real.github, message);
		assertGone(real.stripe, message);
		assert.match(message, /GitHub token in a code block: ghp_\*{8}\nStripe key in a code block: sk_live_\*{8}\nTake it out/);
		return true;
	});
	assert.equal((await render('f()', {stopBuild: true})).text, 'f()');
});

test('hides keys in every block of a group', async () => {
	const log = [];
	const ec = new ExpressiveCode({plugins: [pluginNoSecrets()], logger: {warn: text => log.push(text)}});
	const {renderedGroupAst} = await ec.render([{code: real.github, language: 'sh'}, {code: 'f()', language: 'js'}, {code: real.stripe, language: 'sh'}]);
	assertGone(real.github, toHtml(renderedGroupAst));
	assertGone(real.stripe, toHtml(renderedGroupAst));
	assert.equal(log.length, 2);
});

test('says which block of which file', async () => {
	const log = [];
	const code = value => ({type: 'element', tagName: 'pre', properties: {}, children: [{type: 'element', tagName: 'code', properties: {className: ['language-js']}, children: [{type: 'text', value}]}]});
	const tree = {type: 'root', children: [code('f()'), code(`f('${real.github}')`)]};
	const transform = rehypeExpressiveCode({plugins: [pluginNoSecrets()], logger: {warn: text => log.push(text)}});
	await transform(tree, {path: join(process.cwd(), 'docs', 'setup.md'), cwd: process.cwd(), data: {}});
	assertGone(real.github, toHtml(tree));
	assert.deepEqual(log, [`GitHub token hidden in code block 2 of ${join('docs', 'setup.md')}: ghp_******** - take it out of the file, and revoke it if it was real.`]);
});
