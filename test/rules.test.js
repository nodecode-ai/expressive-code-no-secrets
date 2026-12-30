import assert from 'node:assert/strict';
import {test} from 'node:test';
import {findSecrets} from '../src/rules.js';
import {harmless, random, real} from './keys.js';

const around = [['', ''], ['const key = "', '";'], ['<code>', '</code>'], ['(', ')'], ['Use `', '` here.'], ['a\n', '\nb']];

for (const [name, key] of Object.entries(real)) {
	test(`finds ${name}, wherever it stands`, () => {
		for (const [before, after] of around) {
			const text = before + key + after;
			const found = findSecrets(text, []);
			assert.equal(found.length, 1, text);
			const [{start, end, shown}] = found;
			const secret = text.slice(start, end);
			assert.ok(secret.length >= 16 && key.includes(secret));
			assert.ok(!shown.includes(secret));
			assert.deepEqual(findSecrets(`${text.slice(0, start)}********${text.slice(end)}`, []), [], 'a second look finds nothing');
		}
	});
}

for (const text of harmless) {
	test(`leaves alone: ${text.slice(0, 60).replaceAll('\n', ' ')}`, () => {
		for (const [before, after] of around) { assert.deepEqual(findSecrets(before + text + after, []), []); }
	});
}

test('finds several, in order', () => {
	const text = `${real.stripe} and ${real.github}, then ${real.stripe}`;
	const found = findSecrets(text, []);
	assert.deepEqual(found.map(f => f.kind), ['Stripe key', 'GitHub token', 'Stripe key']);
	assert.deepEqual(found.map(f => text.slice(f.start, f.end)), [real.stripe.slice(8), real.github.slice(4), real.stripe.slice(8)]);
});

test('leaves allowed texts alone', () => {
	assert.deepEqual(findSecrets(`"${real.google}"`, [real.google]), []);
	assert.deepEqual(findSecrets(`"${real.google}"`, [real.google.slice(0, 16)]), []);
	assert.equal(findSecrets(`"${real.google}" "${real.github}"`, [real.google]).length, 1);
	assert.equal(findSecrets(real.google, ['']).length, 1);
});

test('misses few keys', () => {
	const make = {hex: () => `sk-${random('hex', 32)}`, letters: () => `sk-${random('x', 48)}`, aws: () => `AKIA${random('aws', 16)}`, github: () => `ghp_${random('x', 36)}`};
	for (const [name, key] of Object.entries(make)) {
		const missed = Array.from({length: 3000}, key).filter(k => !findSecrets(k, []).length).length;
		assert.ok(missed <= 15, `${name}: ${missed} of 3000 missed`);
	}
});

test('stays fast on large blocks', () => {
	for (const text of [random('w', 200).repeat(5000), 'a-'.repeat(300000), '{"token": "", "id": 1}\n'.repeat(30000), '-----BEGIN PRIVATE KEY-----\n'.repeat(3000)]) {
		const start = performance.now();
		findSecrets(text, []);
		assert.ok(performance.now() - start < 3000, `${Math.round(performance.now() - start)} ms for ${text.length} characters`);
	}
});
