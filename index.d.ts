import type {ExpressiveCodePlugin} from '@expressive-code/core';

export interface PluginNoSecretsOptions {
	/** Texts that look like a secret and are not. */
	allow?: string[] | undefined;
	/**
	 * Stop with an error instead of hiding the secret.
	 * @default false
	 */
	stopBuild?: boolean | undefined;
}

/** Hides API keys, tokens and private keys in code blocks. */
export declare function pluginNoSecrets(options?: PluginNoSecretsOptions): ExpressiveCodePlugin;
