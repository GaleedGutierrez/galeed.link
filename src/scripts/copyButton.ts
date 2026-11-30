// Copy buttons: `<button data-copy="<id>" hidden>` copies the text of the
// element with that id. Its `[data-copy-label]` shows the outcome in place
// (so the row never reflows) and the `role="status"` element right after it
// announces it. Buttons stay hidden where the Clipboard API is missing (no
// JS, or not a secure context): the text itself is still there to select.

const FEEDBACK_MS = 2000;
/** Visible label and announcement for each state. */
const STATES = {
	idle: { label: 'Copiar', message: '' },
	copied: { label: 'Copiado', message: 'Email copiado' },
	failed: {
		label: 'No se pudo copiar',
		message: 'No se pudo copiar el email',
	},
} as const;
const timers = new WeakMap<HTMLElement, ReturnType<typeof setTimeout>>();
// The last message announced, page-wide.
const announced = { message: '' };

const setLabel = (button: HTMLElement, label: string): void => {
	const element = button.querySelector('[data-copy-label]');

	if (element) {
		element.textContent = label;
	}
};

const clearState = (button: HTMLElement): void => {
	delete button.dataset.copied;
	delete button.dataset.failed;
	setLabel(button, STATES.idle.label);
};

const report = (button: HTMLElement, isCopied: boolean): void => {
	const status = button.nextElementSibling;

	clearTimeout(timers.get(button));
	clearState(button);

	const state = isCopied ? STATES.copied : STATES.failed;
	let message: string = state.message;

	// VoiceOver skips a message equal to the region's last one, even after
	// it was emptied: a no-break space makes it differ without being read.
	if (message === announced.message) {
		message += '\u{A0}';
	}

	announced.message = message;

	if (status) {
		status.textContent = '';
	}

	button.dataset[isCopied ? 'copied' : 'failed'] = '';
	setLabel(button, state.label);
	requestAnimationFrame(() => {
		if (status) {
			status.textContent = message;
		}
	});
	timers.set(
		button,
		setTimeout(() => {
			clearState(button);

			// No stale "Email copiado" left for screen reader browse mode.
			if (status) {
				status.textContent = '';
			}
		}, FEEDBACK_MS),
	);
};

const copy = async (button: HTMLElement): Promise<void> => {
	const id = button.dataset.copy;
	const text = id
		? document.querySelector(`#${CSS.escape(id)}`)?.textContent.trim()
		: undefined;

	if (!text) {
		return;
	}

	try {
		await navigator.clipboard.writeText(text);
		report(button, true);
	} catch {
		// Permission denied: show and announce the failure too.
		report(button, false);
	}
};

export const initCopyButtons = (): void => {
	// The lib types say clipboard always exists, but it is undefined
	// outside secure contexts.
	// eslint-disable-next-line @typescript-eslint/no-unnecessary-condition -- see above
	if (!navigator.clipboard?.writeText) {
		return;
	}

	for (const button of document.querySelectorAll<HTMLElement>(
		'button[data-copy]',
	)) {
		button.hidden = false;
		button.addEventListener('click', () => {
			void copy(button);
		});
	}
};
