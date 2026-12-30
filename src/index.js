import {findSecrets, mask} from './rules.js';

/**
 * Hides API keys, tokens and private keys in code blocks.
 *
 * @param {import('../index.js').PluginNoSecretsOptions} [options]
 * @returns {import('@expressive-code/core').ExpressiveCodePlugin}
 */
export function pluginNoSecrets({allow = [], stopBuild = false} = {}) {
	// What was found in a group of code blocks, until the group is finished
	const findings = new WeakMap();

	return {
		name: 'No Secrets',
		hooks: {
			// Before the highlighter and other plugins read the code
			preprocessCode: hideInCode,
			// Once more for what they added, while the code can still be changed
			postprocessAnalyzedCode: hideInCode,
			// Titles and everything else that has been put on the block by now
			postprocessRenderedBlockGroup({renderedGroupContents, renderData}) {
				const [{codeBlock}] = renderedGroupContents;
				const {logger, secrets} = findings.get(codeBlock);
				// The code itself has been checked in one piece. Here it is cut up by the highlighter.
				const checked = renderedGroupContents.map(({codeBlock}) => codeBlock.code).join('\n');
				hideInTree(renderData.groupAst, text => (checked.includes(text) ? text : hide(text, secrets)));
				if (!secrets.size) { return; }

				const place = describe(codeBlock);
				if (stopBuild) {
					throw new Error([...secrets.values()].map(({kind, shown}) => `${kind} in ${place}: ${shown}`).join('\n') +
						'\nTake it out, and revoke it if it was real. If it is not a secret, add it to "allow".');
				}
				for (const {kind, shown} of secrets.values()) {
					logger.warn(`${kind} hidden in ${place}: ${shown} - take it out of the file, and revoke it if it was real.`);
				}
			}
		}
	};

	function hideInCode({codeBlock, groupContents: [first], config}) {
		if (!findings.has(first.codeBlock)) {
			findings.set(first.codeBlock, {logger: config.logger, secrets: new Map()});
		}
		const found = find(codeBlock.code, findings.get(first.codeBlock).secrets);
		if (!found.length) { return; }

		// Line by line, so that line numbers, markers and highlighting stay where they are
		let lineStart = 0;
		for (const line of codeBlock.getLines()) {
			const {text} = line;
			for (const {start, end} of found) {
				const from = Math.max(start - lineStart, 0);
				const part = text.slice(from, Math.max(end - lineStart, 0));
				if (part.trim()) {
					line.editText(from + part.length - part.trimStart().length, from + part.trimEnd().length, mask);
				}
			}
			lineStart += text.length + 1;
		}
	}

	function hide(text, secrets) {
		for (const {start, end} of find(text, secrets)) { text = text.slice(0, start) + mask + text.slice(end); }
		return text;
	}

	// From the last to the first, so hiding one doesn't move the others
	function find(text, secrets) {
		const found = findSecrets(text, allow);
		for (const {kind, shown, start, end} of found) { secrets.set(text.slice(start, end), {kind, shown}); }
		return found.reverse();
	}
}

function hideInTree(node, hide) {
	if (typeof node.value === 'string') { node.value = hide(node.value); }
	for (const [name, value] of Object.entries(node.properties ?? {})) {
		if (typeof value === 'string') { node.properties[name] = hide(value); }
	}
	for (const child of node.children ?? []) { hideInTree(child, hide); }
}

function describe({parentDocument}) {
	const file = parentDocument?.sourceFilePath;
	if (!file) { return 'a code block'; }
	const folder = globalThis.process?.cwd?.();
	const path = folder && file.startsWith(folder) ? file.slice(folder.length + 1) : file;
	const index = parentDocument.positionInDocument?.groupIndex;
	return index === undefined ? path : `code block ${index + 1} of ${path}`;
}
