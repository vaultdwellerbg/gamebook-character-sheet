import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { AppComponent } from './app.component';
import { routes } from './app.routes';
import { HeroStoreService } from './core/services/hero-store.service';

describe('AppComponent', () => {
  const storageKey = 'gamebook-character-sheet.hero';
  let fixture: ComponentFixture<AppComponent>;
  let store: HeroStoreService;

  beforeEach(async () => {
    localStorage.removeItem(storageKey);
    await TestBed.configureTestingModule({
      imports: [AppComponent],
      providers: [provideRouter(routes)]
    }).compileComponents();

    fixture = TestBed.createComponent(AppComponent);
    store = TestBed.inject(HeroStoreService);
    fixture.detectChanges();
  });

  afterEach(() => {
    localStorage.removeItem(storageKey);
  });

  it('renders banner and navigation links', () => {
    const nativeElement = fixture.nativeElement as HTMLElement;
    const text = nativeElement.textContent ?? '';

    expect(text).toContain('DestinyQuest Tracker');
    expect(text).toContain('Character');
    expect(text).toContain('Stash');
    expect(text).toContain('Combat');
    expect(text).toContain('Settings');
  });

  it('shows a fallback heading when the hero name is blank', () => {
    store.updateHeroName('');
    fixture.detectChanges();

    expect((fixture.nativeElement as HTMLElement).textContent).toContain('Unnamed Hero');
  });
});
