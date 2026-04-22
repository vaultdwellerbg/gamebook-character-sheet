import { ComponentFixture, TestBed } from '@angular/core/testing';
import { HistoryPageComponent } from './history-page.component';

describe('HistoryPageComponent', () => {
  const storageKey = 'gamebook-character-sheet.hero';
  let fixture: ComponentFixture<HistoryPageComponent>;

  beforeEach(async () => {
    localStorage.removeItem(storageKey);
    await TestBed.configureTestingModule({
      imports: [HistoryPageComponent]
    }).compileComponents();

    fixture = TestBed.createComponent(HistoryPageComponent);
    fixture.detectChanges();
  });

  afterEach(() => {
    localStorage.removeItem(storageKey);
  });

  it('renders history entries from the hero store', () => {
    const nativeElement = fixture.nativeElement as HTMLElement;
    const cards = nativeElement.querySelectorAll('.history-card');

    expect(cards.length).toBeGreaterThan(0);
    expect(nativeElement.textContent).toContain('Hero sheet created with traveller defaults.');
  });
});
