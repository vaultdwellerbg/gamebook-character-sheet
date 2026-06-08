import { ComponentFixture, TestBed } from '@angular/core/testing';
import { CareerDialogComponent } from './career-dialog.component';

describe('CareerDialogComponent', () => {
  let fixture: ComponentFixture<CareerDialogComponent>;
  let component: CareerDialogComponent;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [CareerDialogComponent]
    }).compileComponents();

    fixture = TestBed.createComponent(CareerDialogComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('starts empty when no career is provided', () => {
    expect(component['careerName']()).toBe('');
    expect(component['selectedAbilityIds']()).toEqual([]);
    expect(getNameInput().value).toBe('');
  });

  it('patches the dialog from the current career', () => {
    fixture.componentRef.setInput('career', { name: 'Field Medic', abilityIds: ['heal'] });
    fixture.detectChanges();

    expect(component['careerName']()).toBe('Field Medic');
    expect(component['selectedAbilityIds']()).toEqual(['heal']);
    expect(getNameInput().value).toBe('Field Medic');
    expect(fixture.nativeElement.textContent).toContain('Heal');
  });

  it('marks the dialog as accessible and focuses the name input', async () => {
    await fixture.whenStable();
    fixture.detectChanges();

    const dialog = getDialog();
    const heading = dialog.querySelector('h2') as HTMLElement;

    expect(dialog.getAttribute('role')).toBe('dialog');
    expect(dialog.getAttribute('aria-modal')).toBe('true');
    expect(dialog.getAttribute('aria-labelledby')).toBe(heading.id);
    expect(document.activeElement).toBe(getNameInput());
  });

  it('emits cancel when escape is pressed inside the dialog', () => {
    const cancelSpy = spyOn(component['dialogCancel'], 'emit');

    getDialog().dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));

    expect(cancelSpy).toHaveBeenCalled();
  });

  it('emits cancel from the backdrop and bottom cancel button', () => {
    const cancelSpy = spyOn(component['dialogCancel'], 'emit');

    getBackdrop().click();
    getButton('Cancel').click();

    expect(cancelSpy).toHaveBeenCalledTimes(2);
  });

  it('restores focus to the opener when destroyed', async () => {
    fixture.destroy();

    const opener = document.createElement('button');
    opener.type = 'button';
    opener.textContent = 'Open career dialog';
    document.body.append(opener);
    opener.focus();

    fixture = TestBed.createComponent(CareerDialogComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
    await fixture.whenStable();

    expect(document.activeElement).toBe(getNameInput());

    fixture.destroy();
    await Promise.resolve();

    expect(document.activeElement).toBe(opener);

    opener.remove();
  });

  it('cycles focus inside the dialog from the last action to the name input', () => {
    component['careerName'].set('Field Medic');
    fixture.detectChanges();

    const saveButton = getButton('Save career');
    saveButton.focus();

    const tabEvent = new KeyboardEvent('keydown', { key: 'Tab', bubbles: true });
    const preventDefaultSpy = spyOn(tabEvent, 'preventDefault').and.callThrough();
    getDialog().dispatchEvent(tabEvent);

    expect(preventDefaultSpy).toHaveBeenCalled();
    expect(document.activeElement).toBe(getNameInput());
  });

  it('suggests abilities by name only and removes selected chips', () => {
    component['abilitySearch'].set('heal');
    fixture.detectChanges();

    expect(component['abilitySuggestions']().map((ability) => ability.id)).toContain('heal');

    component['addAbility']('heal');
    fixture.detectChanges();

    expect(component['selectedAbilityIds']()).toEqual(['heal']);
    expect(component['selectedAbilities']().map((ability) => ability.id)).toEqual(['heal']);

    component['removeAbility']('heal');

    expect(component['selectedAbilityIds']()).toEqual([]);
  });

  it('does not suggest abilities when only the description matches', () => {
    component['abilitySearch'].set('surround');
    fixture.detectChanges();

    expect(component['abilitySuggestions']()).toEqual([]);
  });

  it('ranks autocomplete matches by exact name before starts-with and contains', () => {
    component['abilitySearch'].set('focus');
    fixture.detectChanges();

    expect(
      component['abilitySuggestions']()
        .map((ability) => ability.name)
        .slice(0, 2)
    ).toEqual(['Focus', 'Focused strike']);

    component['abilitySearch'].set('heal');
    fixture.detectChanges();

    expect(
      component['abilitySuggestions']()
        .map((ability) => ability.name)
        .slice(0, 2)
    ).toEqual(['Heal', 'Greater heal']);
  });

  it('excludes selected abilities from suggestions and disables search at two abilities', () => {
    component['abilitySearch'].set('heal');
    fixture.detectChanges();

    getSuggestionButton('Heal').click();
    component['abilitySearch'].set('heal');
    fixture.detectChanges();

    expect(component['abilitySuggestions']().map((ability) => ability.name)).not.toContain('Heal');
    expect(component['abilitySuggestions']().map((ability) => ability.name)).toContain(
      'Greater heal'
    );

    component['addAbility']('focus');
    fixture.detectChanges();

    expect(getSearchInput().disabled).toBeTrue();
    expect(component['abilitySuggestions']()).toEqual([]);
  });

  it('does not save whitespace-only career names from the dialog', () => {
    const saveSpy = spyOn(component['saveCareer'], 'emit');
    const nameInput = getNameInput();

    nameInput.value = '   ';
    nameInput.dispatchEvent(new Event('input'));
    fixture.detectChanges();

    expect(getButton('Save career').disabled).toBeTrue();

    nameInput.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', bubbles: true }));

    expect(saveSpy).not.toHaveBeenCalled();
  });

  it('limits attached abilities to two and emits save payloads', () => {
    const saveSpy = spyOn(component['saveCareer'], 'emit');

    component['careerName'].set('Field Medic');
    component['addAbility']('heal');
    component['addAbility']('focus');
    component['addAbility']('bleed');
    fixture.detectChanges();

    expect(component['selectedAbilityIds']()).toEqual(['heal', 'focus']);
    expect(component['abilitySuggestions']()).toEqual([]);

    component['save']();

    expect(saveSpy).toHaveBeenCalledWith({
      name: 'Field Medic',
      abilityIds: ['heal', 'focus']
    });
  });

  it('emits clear when a current career exists', () => {
    const clearSpy = spyOn(component['clearCareer'], 'emit');
    fixture.componentRef.setInput('career', { name: 'Field Medic', abilityIds: [] });
    fixture.detectChanges();

    getButton('Clear career').click();

    expect(clearSpy).toHaveBeenCalled();
  });

  function getDialog(): HTMLElement {
    const dialog = fixture.nativeElement.querySelector('.dialog-card');

    if (!(dialog instanceof HTMLElement)) {
      throw new Error('Expected the career dialog to render.');
    }

    return dialog;
  }

  function getBackdrop(): HTMLButtonElement {
    const backdrop = fixture.nativeElement.querySelector('.dialog-backdrop');

    if (!(backdrop instanceof HTMLButtonElement)) {
      throw new Error('Expected the dialog backdrop to render.');
    }

    return backdrop;
  }

  function getNameInput(): HTMLInputElement {
    const input = fixture.nativeElement.querySelector('input[placeholder="Career name"]');

    if (!(input instanceof HTMLInputElement)) {
      throw new Error('Expected the career name input to render.');
    }

    return input;
  }

  function getSearchInput(): HTMLInputElement {
    const input = fixture.nativeElement.querySelector('input[placeholder="Search abilities"]');

    if (!(input instanceof HTMLInputElement)) {
      throw new Error('Expected the ability search input to render.');
    }

    return input;
  }

  function getSuggestionButton(label: string): HTMLButtonElement {
    const buttons = Array.from(
      fixture.nativeElement.querySelectorAll('.suggestion-button')
    ) as HTMLButtonElement[];
    const suggestion = buttons.find((candidate) => candidate.textContent?.includes(label));

    if (!(suggestion instanceof HTMLButtonElement)) {
      throw new Error(`Expected ${label} suggestion to render.`);
    }

    return suggestion;
  }

  function getButton(label: string): HTMLButtonElement {
    const buttons = Array.from(
      fixture.nativeElement.querySelectorAll('button')
    ) as HTMLButtonElement[];
    const button = buttons.find((candidate) => candidate.textContent?.trim() === label);

    if (!(button instanceof HTMLButtonElement)) {
      throw new Error(`Expected ${label} button to render.`);
    }

    return button;
  }
});
