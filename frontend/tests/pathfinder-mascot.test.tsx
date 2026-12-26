import { render } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { PathfinderMascot } from '@/components/mascot/pathfinder-mascot';

describe('PathfinderMascot', () => {
  it('renders decorative, non-focusable artwork with a motion layer', () => {
    const { container } = render(<PathfinderMascot className="size-16" />);
    const artwork = container.querySelector('svg');
    expect(artwork).toHaveAttribute('aria-hidden', 'true');
    expect(artwork).toHaveAttribute('focusable', 'false');
    expect(artwork).toHaveClass('size-16');
    expect(artwork?.querySelector('.mascot-wave')).toBeInTheDocument();
  });
});
