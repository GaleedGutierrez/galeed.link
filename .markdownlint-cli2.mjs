import { markdownlint } from '@galeedgutierrez/frontend-config/markdownlint';

// DESIGN_SYSTEM.md caps its own lines at 400 characters (a
// markdownlint-configure-file comment at its top): Prettier skips it.
export default markdownlint({
	// Impeccable's copies for Copilot: third-party files, installed as-is.
	ignores: ['.github/agents/**', '.github/skills/**'],
});
