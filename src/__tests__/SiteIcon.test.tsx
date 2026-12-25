// @vitest-environment jsdom
import { afterEach, expect, it } from 'vitest';
import { cleanup, render, screen, fireEvent } from '@testing-library/react';
import { SiteIcon } from '../components/SiteIcon';

afterEach(cleanup);
const site = { name: 'cpa', url: 'https://example.org/admin?x=1', icon: '' };
const local = 'https://example.org/favicon.ico';
const api = 'https://www.google.com/s2/favicons?domain={domain}&sz=64';
const google = api.replace('{domain}', 'example.org');
const img = () => screen.getByRole('img', { hidden: true }) as HTMLImageElement;

it.each(['', google, 'https://www.faviconextractor.com/favicon/example.org?larger=true'])(
  'tries the site before the configured API for %s',
  (icon) => {
    render(<SiteIcon site={{ ...site, icon }} iconApi={api} />);
    expect(img().src).toBe(local);
    fireEvent.error(img());
    expect(img().src).toBe(google);
    fireEvent.error(img());
    expect(screen.getByText('C')).toBeTruthy();
  }
);

it('preserves manual icons and restarts when edited', () => {
  const { rerender } = render(<SiteIcon site={{ ...site, icon: '/logo.svg' }} />);
  expect(img().getAttribute('src')).toBe('/logo.svg');
  fireEvent.error(img());
  expect(img().src).toBe(local);
  rerender(<SiteIcon site={{ ...site, icon: '/new.svg' }} />);
  expect(img().getAttribute('src')).toBe('/new.svg');
});

it('accepts small site icons and rejects the Google globe', () => {
  render(<SiteIcon site={site} iconApi={api} />);
  for (const src of [local, google]) {
    expect(img().src).toBe(src);
    Object.defineProperties(img(), { naturalWidth: { value: 16 }, naturalHeight: { value: 16 } });
    fireEvent.load(img());
    if (src === local) fireEvent.error(img());
  }
  expect(screen.getByText('C')).toBeTruthy();
});

it('does not send a private address to the API', () => {
  render(<SiteIcon site={{ ...site, url: 'https://192.168.1.1' }} />);
  expect(screen.getByText('C')).toBeTruthy();
});

it.each([
  ['navidrome', '/app/favicon-32x32.png'],
  ['dtk', '/favicon.svg'],
  ['redink', '/logo.png'],
])('uses the %s icon with its port and falls back to ico', (host, path) => {
  const origin = 'https://' + host + '.example.org:8443';
  render(<SiteIcon site={{ ...site, url: origin + '/admin' }} />);
  expect(img().src).toBe(origin + path);
  fireEvent.error(img());
  expect(img().src).toBe(origin + '/favicon.ico');
});
