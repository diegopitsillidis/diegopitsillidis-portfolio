import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import Projects from './Projects';

jest.mock('../config');
jest.mock('../components/algorithmVis/SortingVis', () => ({
  __esModule: true,
  default: () => <div data-testid="sorting-vis" />,
}));

describe('Lab page', () => {
  beforeEach(() => {
    global.fetch = jest.fn(() => Promise.resolve({ ok: true, json: () => Promise.resolve([]) })) as jest.Mock;
  });

  test('renders the lab heading and every project', () => {
    render(
      <MemoryRouter>
        <Projects />
      </MemoryRouter>,
    );
    expect(screen.getByRole('heading', { level: 1, name: 'Lab' })).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: 'Sorting, measured' })).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: 'Pathfinding, compared' })).toBeInTheDocument();
  });

  test('embeds the Minesweeper preview', () => {
    render(
      <MemoryRouter>
        <Projects />
      </MemoryRouter>,
    );
    expect(screen.getByTestId('minesweeper-preview')).toBeInTheDocument();
  });
});
