import { describe, it, expect, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import { userEvent } from '@testing-library/user-event';
import { HamburgerIcon } from './HamburgerIcon';

describe('HamburgerIcon', () => {
  const mockOnClick = vi.fn();

  beforeEach(() => {
    mockOnClick.mockClear();
  });

  it('renders with hamburger state when closed', () => {
    render(<HamburgerIcon isOpen={false} onClick={mockOnClick} />);
    
    const button = screen.getByRole('button');
    expect(button).toHaveAttribute('aria-label', 'Open menu');
    expect(button).toHaveAttribute('aria-expanded', 'false');
    
    // Check that hamburger bars are in default position
    const bars = button.querySelectorAll('span');
    expect(bars).toHaveLength(3);
    
    // Top bar should not be rotated
    expect(bars[0]).not.toHaveClass('rotate-45');
    // Middle bar should be visible
    expect(bars[1]).toHaveClass('opacity-100');
    // Bottom bar should not be rotated
    expect(bars[2]).not.toHaveClass('-rotate-45');
  });

  it('renders with X state when open', () => {
    render(<HamburgerIcon isOpen={true} onClick={mockOnClick} />);
    
    const button = screen.getByRole('button');
    expect(button).toHaveAttribute('aria-label', 'Close menu');
    expect(button).toHaveAttribute('aria-expanded', 'true');
    
    const bars = button.querySelectorAll('span');
    
    // Top bar should be rotated and translated
    expect(bars[0]).toHaveClass('rotate-45', 'translate-y-1.5');
    // Middle bar should be hidden
    expect(bars[1]).toHaveClass('opacity-0', 'scale-0');
    // Bottom bar should be rotated and translated
    expect(bars[2]).toHaveClass('-rotate-45', '-translate-y-1.5');
  });

  it('calls onClick when clicked', async () => {
    const user = userEvent.setup();
    render(<HamburgerIcon isOpen={false} onClick={mockOnClick} />);
    
    const button = screen.getByRole('button');
    await user.click(button);
    
    expect(mockOnClick).toHaveBeenCalledTimes(1);
  });

  it('has proper keyboard accessibility', async () => {
    const user = userEvent.setup();
    render(<HamburgerIcon isOpen={false} onClick={mockOnClick} />);
    
    const button = screen.getByRole('button');
    
    // Should be focusable
    button.focus();
    expect(button).toHaveFocus();
    
    // Should trigger on Enter key
    await user.keyboard('{Enter}');
    expect(mockOnClick).toHaveBeenCalledTimes(1);
    
    // Should trigger on Space key
    await user.keyboard(' ');
    expect(mockOnClick).toHaveBeenCalledTimes(2);
  });

  it('applies custom className', () => {
    render(<HamburgerIcon isOpen={false} onClick={mockOnClick} className="custom-class" />);
    
    const button = screen.getByRole('button');
    expect(button).toHaveClass('custom-class');
  });

  it('has proper transition classes for smooth animation', () => {
    render(<HamburgerIcon isOpen={false} onClick={mockOnClick} />);
    
    const button = screen.getByRole('button');
    const bars = button.querySelectorAll('span');
    
    // All bars should have transition classes
    bars.forEach(bar => {
      expect(bar).toHaveClass('transition-all', 'duration-700', 'ease-out');
    });
  });
});
