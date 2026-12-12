import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { AppRoutes } from './App';

jest.mock('./config');

function renderAt(path: string) {
  return render(
    <MemoryRouter initialEntries={[path]}>
      <AppRoutes />
    </MemoryRouter>,
  );
}

beforeAll(() => {
  window.scrollTo = jest.fn();
  Element.prototype.scrollIntoView = jest.fn();
});

test('home page leads with the name in the main heading', () => {
  renderAt('/');
  expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent(
    /Diego Pitsillidis/,
  );
});

test('home page shows the client sites and the services offer', () => {
  renderAt('/');
  expect(screen.getByText('limassolianleathers.com')).toBeInTheDocument();
  expect(screen.getByText('chipmunkgrowthengine.com')).toBeInTheDocument();
  expect(screen.getByText('chipmunkdeals.com')).toBeInTheDocument();
  expect(
    screen.getByRole('heading', { name: 'The Launch Build' }),
  ).toBeInTheDocument();
});

test('unknown routes render the not-found page', () => {
  renderAt('/nope');
  expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent(
    /doesn’t exist/,
  );
});

test('the private workout page renders, is noindex and is not linked anywhere', async () => {
  renderAt('/workout');
  expect(
    await screen.findByRole('heading', {
      level: 1,
      name: 'Weekly Workout Program',
    }),
  ).toBeInTheDocument();
  expect(document.head.querySelector('meta[name="robots"]')).toHaveAttribute(
    'content',
    'noindex, nofollow',
  );
  expect(document.querySelector('a[href*="workout"]')).toBeNull();
});
