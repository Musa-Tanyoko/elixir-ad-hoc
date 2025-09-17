import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { renderHook } from '@testing-library/react';
import { useRef } from 'react';
import { useOnClickOutside } from './useOnClickOutside';

describe('useOnClickOutside', () => {
  let mockHandler: ReturnType<typeof vi.fn>;
  let mockElement: HTMLDivElement;

  beforeEach(() => {
    mockHandler = vi.fn();
    mockElement = document.createElement('div');
    document.body.appendChild(mockElement);
  });

  afterEach(() => {
    document.body.removeChild(mockElement);
    vi.clearAllMocks();
  });

  it('calls handler when clicking outside the element', () => {
    const { result } = renderHook(() => {
      const ref = useRef<HTMLDivElement>(null);
      ref.current = mockElement;
      useOnClickOutside(ref, mockHandler);
      return ref;
    });

    // Click outside the element
    const outsideElement = document.createElement('div');
    document.body.appendChild(outsideElement);
    
    const mouseDownEvent = new MouseEvent('mousedown', {
      bubbles: true,
      cancelable: true,
    });
    
    Object.defineProperty(mouseDownEvent, 'target', {
      value: outsideElement,
      enumerable: true,
    });

    document.dispatchEvent(mouseDownEvent);

    expect(mockHandler).toHaveBeenCalledTimes(1);
    expect(mockHandler).toHaveBeenCalledWith(mouseDownEvent);

    document.body.removeChild(outsideElement);
  });

  it('does not call handler when clicking inside the element', () => {
    const { result } = renderHook(() => {
      const ref = useRef<HTMLDivElement>(null);
      ref.current = mockElement;
      useOnClickOutside(ref, mockHandler);
      return ref;
    });

    // Click inside the element
    const mouseDownEvent = new MouseEvent('mousedown', {
      bubbles: true,
      cancelable: true,
    });
    
    Object.defineProperty(mouseDownEvent, 'target', {
      value: mockElement,
      enumerable: true,
    });

    document.dispatchEvent(mouseDownEvent);

    expect(mockHandler).not.toHaveBeenCalled();
  });

  it('does not call handler when clicking on child elements', () => {
    const childElement = document.createElement('span');
    mockElement.appendChild(childElement);

    const { result } = renderHook(() => {
      const ref = useRef<HTMLDivElement>(null);
      ref.current = mockElement;
      useOnClickOutside(ref, mockHandler);
      return ref;
    });

    // Click on child element
    const mouseDownEvent = new MouseEvent('mousedown', {
      bubbles: true,
      cancelable: true,
    });
    
    Object.defineProperty(mouseDownEvent, 'target', {
      value: childElement,
      enumerable: true,
    });

    document.dispatchEvent(mouseDownEvent);

    expect(mockHandler).not.toHaveBeenCalled();
  });

  it('handles touch events', () => {
    const { result } = renderHook(() => {
      const ref = useRef<HTMLDivElement>(null);
      ref.current = mockElement;
      useOnClickOutside(ref, mockHandler);
      return ref;
    });

    // Touch outside the element
    const outsideElement = document.createElement('div');
    document.body.appendChild(outsideElement);
    
    const touchStartEvent = new TouchEvent('touchstart', {
      bubbles: true,
      cancelable: true,
    });
    
    Object.defineProperty(touchStartEvent, 'target', {
      value: outsideElement,
      enumerable: true,
    });

    document.dispatchEvent(touchStartEvent);

    expect(mockHandler).toHaveBeenCalledTimes(1);
    expect(mockHandler).toHaveBeenCalledWith(touchStartEvent);

    document.body.removeChild(outsideElement);
  });

  it('does not call handler when ref is null', () => {
    const { result } = renderHook(() => {
      const ref = useRef<HTMLDivElement>(null);
      // Don't set ref.current
      useOnClickOutside(ref, mockHandler);
      return ref;
    });

    const mouseDownEvent = new MouseEvent('mousedown', {
      bubbles: true,
      cancelable: true,
    });

    document.dispatchEvent(mouseDownEvent);

    expect(mockHandler).not.toHaveBeenCalled();
  });
});
