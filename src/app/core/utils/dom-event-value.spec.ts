import { getControlValue } from './dom-event-value';

describe('getControlValue', () => {
  it('returns the value from supported form controls', () => {
    const input = document.createElement('input');
    input.value = 'input-value';

    const select = document.createElement('select');
    select.innerHTML = '<option value="mage">Mage</option>';
    select.value = 'mage';

    const textarea = document.createElement('textarea');
    textarea.value = 'notes';

    expect(
      getControlValue(new Event('input', { bubbles: true, cancelable: true, composed: true }))
    ).toBe('');
    expect(getControlValue({ target: input } as unknown as Event)).toBe('input-value');
    expect(getControlValue({ target: select } as unknown as Event)).toBe('mage');
    expect(getControlValue({ target: textarea } as unknown as Event)).toBe('notes');
  });
});
