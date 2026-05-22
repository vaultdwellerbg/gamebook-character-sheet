const FOCUSABLE_SELECTOR = [
  'a[href]',
  'button:not([disabled])',
  'input:not([disabled]):not([type="hidden"])',
  'select:not([disabled])',
  'textarea:not([disabled])',
  '[tabindex]:not([tabindex="-1"])'
].join(', ');

let dialogCounter = 0;

export function createDialogHeadingId(prefix: string): string {
  dialogCounter += 1;
  return `${prefix}-${dialogCounter}`;
}

export function focusElement(element: HTMLElement | null | undefined): void {
  if (element) {
    element.focus();
  }
}

export function restoreFocus(element: HTMLElement | null | undefined): void {
  queueMicrotask(() => {
    if (element?.isConnected) {
      element.focus();
    }
  });
}

export function trapDialogFocus(
  event: KeyboardEvent,
  container: HTMLElement | null | undefined
): void {
  if (event.key !== 'Tab' || !container) {
    return;
  }

  const focusableElements = [...container.querySelectorAll<HTMLElement>(FOCUSABLE_SELECTOR)].filter(
    (element) => element.getClientRects().length > 0
  );

  if (!focusableElements.length) {
    event.preventDefault();
    return;
  }

  const firstElement = focusableElements[0];
  const lastElement = focusableElements[focusableElements.length - 1];
  const activeElement = document.activeElement;

  if (!(activeElement instanceof HTMLElement) || !container.contains(activeElement)) {
    event.preventDefault();
    focusElement(firstElement);
    return;
  }

  if (event.shiftKey && activeElement === firstElement) {
    event.preventDefault();
    focusElement(lastElement);
    return;
  }

  if (!event.shiftKey && activeElement === lastElement) {
    event.preventDefault();
    focusElement(firstElement);
  }
}
