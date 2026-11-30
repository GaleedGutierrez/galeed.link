import { galeed } from '@galeedgutierrez/eslint-config';

export default galeed({
	tsconfigRootDir: import.meta.dirname,
	// Impeccable's copies for Copilot and Codex: third-party files, installed
	// as-is (the shared config already skips .agents/ and .claude/).
	ignores: [
		'.codex/**',
		'.github/agents/**',
		'.github/hooks/**',
		'.github/skills/**',
	],
});
