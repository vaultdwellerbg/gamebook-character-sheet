import { routes } from './app.routes';

describe('routes', () => {
  it('lazy-loads feature pages with titles and keeps the wildcard redirect', async () => {
    const featureRoutes = routes.filter((route) => route.loadComponent);

    expect(featureRoutes.map((route) => route.title)).toEqual([
      'Character',
      'Equipment',
      'Backpack',
      'Stash',
      'Abilities',
      'Combat',
      'History',
      'Settings'
    ]);

    for (const route of featureRoutes) {
      expect(route.component).toBeUndefined();
      expect(typeof route.loadComponent).toBe('function');

      const component = await route.loadComponent?.();

      expect(component).toBeDefined();
      expect((component as { ɵcmp?: unknown }).ɵcmp).toBeDefined();
    }

    expect(routes[0]).toEqual(jasmine.objectContaining({ path: '', redirectTo: 'character' }));
    expect(routes[routes.length - 1]).toEqual(
      jasmine.objectContaining({ path: '**', redirectTo: 'character' })
    );
  });
});
