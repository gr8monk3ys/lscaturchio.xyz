import { describe, it, expect } from 'vitest';
import { render, screen } from '@testing-library/react';
import { WheelScope } from '@/components/home/letter-wheel';
import { Hero, heroNotes } from '@/components/home/Hero';

const renderHero = () => render(<Hero />, { wrapper: ({ children }) => <WheelScope name="Lorenzo Scaturchio">{children}</WheelScope> });

describe('Hero', () => {
  it('renders the name as the masthead heading', () => {
    renderHero();
    expect(
      screen.getByRole('heading', { name: /Lorenzo Scaturchio/ })
    ).toBeInTheDocument();
  });

  it('exposes a labelled ask form that GETs to /chat', () => {
    const { container } = renderHero();
    const input = screen.getByLabelText('Ask my site anything');
    expect(input).toHaveAttribute('name', 'q');
    const form = container.querySelector('form');
    expect(form).toHaveAttribute('action', '/chat');
    expect(form).toHaveAttribute('method', 'get');
  });

  it('numbers margin notes only for the glosses that exist', () => {
    expect(heroNotes(true, true)).toEqual({ buildingNote: 1, essayNote: 2 });
    expect(heroNotes(false, true)).toEqual({ buildingNote: undefined, essayNote: 1 });
    expect(heroNotes(true, false)).toEqual({ buildingNote: 1, essayNote: undefined });
    expect(heroNotes(false, false)).toEqual({ buildingNote: undefined, essayNote: undefined });
  });

  it('renders suggestion links that prefill the chat query', () => {
    renderHero();
    const suggestion = screen.getByRole('link', { name: 'What do you actually do?' });
    expect(suggestion.getAttribute('href')).toContain('/chat?q=');
  });
});
