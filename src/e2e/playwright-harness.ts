import { existsSync } from 'node:fs';
import { readFile } from 'node:fs/promises';
import { createServer, type IncomingMessage, type Server, type ServerResponse } from 'node:http';
import { extname, join, normalize } from 'node:path';
import { chromium, type Browser, type BrowserContext, type Page } from 'playwright';
import { afterAll, afterEach, beforeAll, beforeEach, expect } from 'vitest';

const DIST_ROOT = join(process.cwd(), 'dist/gamebook-character-sheet/browser');
const MIME_TYPES: Record<string, string> = {
  '.css': 'text/css; charset=utf-8',
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.txt': 'text/plain; charset=utf-8'
};

let server: Server | null = null;
let browser: Browser | null = null;
let context: BrowserContext | null = null;
let page: Page | null = null;
let baseUrl = '';

beforeAll(async () => {
  server = createServer(handleRequest);

  await new Promise<void>((resolve, reject) => {
    server!.once('error', reject);
    server!.listen(0, '127.0.0.1', () => {
      const address = server!.address();

      if (!address || typeof address === 'string') {
        reject(new Error('Could not determine the e2e server address.'));
        return;
      }

      baseUrl = `http://127.0.0.1:${address.port}`;
      resolve();
    });
  });

  browser = await chromium.launch({
    executablePath: '/usr/bin/chromium-browser',
    headless: true
  });
}, 60_000);

beforeEach(async () => {
  context = await browser!.newContext({ acceptDownloads: true });
  page = await context.newPage();
}, 30_000);

afterEach(async () => {
  await page?.close();
  await context?.close();
  page = null;
  context = null;
}, 30_000);

afterAll(async () => {
  await browser?.close();

  if (server) {
    await new Promise<void>((resolve, reject) => {
      server!.close((error) => {
        if (error) {
          reject(error);
          return;
        }

        resolve();
      });
    });
  }
}, 30_000);

export function getPage(): Page {
  if (!page) {
    throw new Error('No Playwright page is active for this test.');
  }

  return page;
}

export async function openApp(path = '/'): Promise<Page> {
  const activePage = getPage();
  await activePage.goto(`${baseUrl}${path}`, { waitUntil: 'networkidle' });
  await activePage.getByRole('link', { name: 'Character' }).waitFor();
  return activePage;
}

export async function reopenApp(path = '/'): Promise<Page> {
  const activeContext = context;

  if (!activeContext) {
    throw new Error('No Playwright context is active for this test.');
  }

  await page?.close();
  page = await activeContext.newPage();
  return openApp(path);
}

export async function expectBannerToContain(text: string): Promise<void> {
  const banner = getPage().getByRole('banner');

  await expect.poll(async () => (await banner.textContent()) ?? '').toContain(text);
}

export async function expectTextVisible(text: string | RegExp): Promise<void> {
  await getPage().getByText(text).first().waitFor();
}

export async function expectTextMissing(text: string | RegExp): Promise<void> {
  const locator = getPage().getByText(text);
  await expect.poll(async () => await locator.count()).toBe(0);
}

function handleRequest(request: IncomingMessage, response: ServerResponse): void {
  const url = new URL(request.url ?? '/', 'http://127.0.0.1');
  const filePath = resolveFilePath(url.pathname);

  readFile(filePath)
    .then((contents) => {
      response.writeHead(200, { 'Content-Type': getContentType(filePath) });
      response.end(contents);
    })
    .catch(() => {
      response.writeHead(500, { 'Content-Type': 'text/plain; charset=utf-8' });
      response.end('Failed to read the requested e2e asset.');
    });
}

function resolveFilePath(pathname: string): string {
  const normalizedPath = normalize(pathname === '/' ? 'index.html' : pathname.replace(/^\//, ''));
  const candidate = join(DIST_ROOT, normalizedPath);

  if (candidate.startsWith(DIST_ROOT) && existsSync(candidate)) {
    return candidate;
  }

  return join(DIST_ROOT, 'index.html');
}

function getContentType(filePath: string): string {
  return MIME_TYPES[extname(filePath)] ?? 'application/octet-stream';
}
