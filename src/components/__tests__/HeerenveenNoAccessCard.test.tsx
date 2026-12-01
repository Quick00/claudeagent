import { act, fireEvent, render, screen } from '@testing-library/react';
import HeerenveenNoAccessCard, { confessionText } from '@/components/HeerenveenNoAccessCard';

jest.mock('next-auth/react', () => ({ signOut: jest.fn() }));

describe('HeerenveenNoAccessCard', () => {
  beforeEach(() => jest.useFakeTimers());
  afterEach(() => jest.useRealTimers());

  const finishVarReview = () => act(() => jest.advanceTimersByTime(3500));

  it('makes them wait for VAR before the verdict', () => {
    render(<HeerenveenNoAccessCard firstName="Jan" />);
    expect(screen.getByText('VAR is checking your access…')).toBeInTheDocument();

    finishVarReview();
    expect(screen.getByRole('heading', { name: 'Access disallowed: offside.' })).toBeInTheDocument();
    expect(screen.getByRole('table')).toHaveTextContent('Ajax');
  });

  it('rejects the appeal whether or not the answer is right', () => {
    render(<HeerenveenNoAccessCard firstName="Jan" />);
    finishVarReview();
    const input = screen.getByLabelText(/how many landstitels/i);

    fireEvent.change(input, { target: { value: '3' } });
    fireEvent.submit(input);
    expect(screen.getByText(/^Wrong\./)).toBeInTheDocument();

    fireEvent.change(input, { target: { value: '0' } });
    fireEvent.submit(input);
    expect(screen.getByText(/Appeal still rejected/)).toBeInTheDocument();
  });

  it('addresses the confession by first name', () => {
    expect(confessionText('Jan')).toMatch(/^I, Jan, confess/);
  });
});
