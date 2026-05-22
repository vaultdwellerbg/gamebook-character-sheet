import {
  createDialogHeadingId,
  focusElement,
  restoreFocus,
  trapDialogFocus
} from './dialog-accessibility';

describe('dialog-accessibility helpers', () => {
  afterEach(() => {
    document
      .querySelectorAll('[data-dialog-test-root="true"]')
      .forEach((element) => element.remove());
  });

  function createTestRoot(): HTMLDivElement {
    const root = document.createElement('div');
    root.dataset['dialogTestRoot'] = 'true';
    document.body.append(root);
    return root;
  }

  it('creates unique heading ids', () => {
    const firstId = createDialogHeadingId('dialog-title');
    const secondId = createDialogHeadingId('dialog-title');

    expect(firstId).toMatch(/^dialog-title-\d+$/);
    expect(secondId).toMatch(/^dialog-title-\d+$/);
    expect(secondId).not.toBe(firstId);
  });

  it('focuses and restores focus for connected elements', async () => {
    const root = createTestRoot();
    const opener = document.createElement('button');
    const target = document.createElement('button');
    root.append(opener, target);

    focusElement(target);
    expect(document.activeElement).toBe(target);

    restoreFocus(opener);
    await Promise.resolve();

    expect(document.activeElement).toBe(opener);
  });

  it('prevents tabbing when the dialog has no focusable elements', () => {
    const root = createTestRoot();
    const container = document.createElement('div');
    root.append(container);
    const event = new KeyboardEvent('keydown', { key: 'Tab' });
    const preventDefaultSpy = spyOn(event, 'preventDefault').and.callThrough();

    trapDialogFocus(event, container);

    expect(preventDefaultSpy).toHaveBeenCalled();
  });

  it('ignores non-tab keys', () => {
    const root = createTestRoot();
    const container = document.createElement('div');
    container.innerHTML = '<button type="button">Only button</button>';
    root.append(container);
    const event = new KeyboardEvent('keydown', { key: 'Enter' });
    const preventDefaultSpy = spyOn(event, 'preventDefault').and.callThrough();

    trapDialogFocus(event, container);

    expect(preventDefaultSpy).not.toHaveBeenCalled();
  });

  it('moves focus to the first dialog element when focus starts outside', () => {
    const root = createTestRoot();
    const container = document.createElement('div');
    const firstButton = document.createElement('button');
    const secondButton = document.createElement('button');
    const outsideButton = document.createElement('button');
    container.append(firstButton, secondButton);
    root.append(container, outsideButton);
    outsideButton.focus();

    const event = new KeyboardEvent('keydown', { key: 'Tab' });
    const preventDefaultSpy = spyOn(event, 'preventDefault').and.callThrough();

    trapDialogFocus(event, container);

    expect(preventDefaultSpy).toHaveBeenCalled();
    expect(document.activeElement).toBe(firstButton);
  });

  it('wraps focus from first to last on shift-tab', () => {
    const root = createTestRoot();
    const container = document.createElement('div');
    const firstButton = document.createElement('button');
    const lastButton = document.createElement('button');
    container.append(firstButton, lastButton);
    root.append(container);
    firstButton.focus();

    const event = new KeyboardEvent('keydown', { key: 'Tab', shiftKey: true });
    const preventDefaultSpy = spyOn(event, 'preventDefault').and.callThrough();

    trapDialogFocus(event, container);

    expect(preventDefaultSpy).toHaveBeenCalled();
    expect(document.activeElement).toBe(lastButton);
  });

  it('wraps focus from last to first on tab', () => {
    const root = createTestRoot();
    const container = document.createElement('div');
    const firstButton = document.createElement('button');
    const lastButton = document.createElement('button');
    container.append(firstButton, lastButton);
    root.append(container);
    lastButton.focus();

    const event = new KeyboardEvent('keydown', { key: 'Tab' });
    const preventDefaultSpy = spyOn(event, 'preventDefault').and.callThrough();

    trapDialogFocus(event, container);

    expect(preventDefaultSpy).toHaveBeenCalled();
    expect(document.activeElement).toBe(firstButton);
  });
});
