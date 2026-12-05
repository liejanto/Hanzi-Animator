import { describe, it, expect, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import type { StrokeAnimation } from '../hooks/useStrokeAnimation';
import StudioControls from './StudioControls';

function makeAnim(overrides: Partial<StrokeAnimation> = {}): StrokeAnimation {
  return {
    strokeIndex: 1,
    progress: 0.2,
    isPlaying: false,
    isFinished: false,
    speed: 'normal',
    overallProgress: 0.3,
    play: vi.fn(),
    pause: vi.fn(),
    toggle: vi.fn(),
    next: vi.fn(),
    prev: vi.fn(),
    restart: vi.fn(),
    setSpeed: vi.fn(),
    ...overrides,
  };
}

const baseProps = {
  strokeCount: 5,
  mode: 'animation' as const,
  showGrid: true,
  showGhost: true,
  onToggleGrid: vi.fn(),
  onToggleGhost: vi.fn(),
  canvasSize: 'medium' as const,
  onCanvasSizeChange: vi.fn(),
};

describe('StudioControls', () => {
  it('renders transport, speed and progress in animation mode', () => {
    const anim = makeAnim();
    render(<StudioControls anim={anim} {...baseProps} />);

    expect(screen.getByRole('button', { name: /previous/i })).toBeEnabled();
    expect(screen.getByRole('button', { name: 'Play' })).toBeEnabled();
    expect(screen.getByRole('button', { name: /next/i })).toBeEnabled();
    expect(screen.getByRole('button', { name: /restart/i })).toBeEnabled();
    // "Stroke 2 of 5" is split across nested <span>s; match the label container.
    const label = screen.getByText(
      (content, el) => el?.tagName === 'SPAN' && el.textContent === 'Stroke 2 of 5',
    );
    expect(label).toBeInTheDocument();
    expect(screen.getByText('30%')).toBeInTheDocument();
    // active speed button
    expect(screen.getByRole('button', { name: 'Normal' })).toHaveClass('bg-ink-900');
  });

  it('drives the speed selector', async () => {
    const user = userEvent.setup();
    const anim = makeAnim();
    render(<StudioControls anim={anim} {...baseProps} />);

    await user.click(screen.getByRole('button', { name: 'Fast' }));
    expect(anim.setSpeed).toHaveBeenCalledWith('fast');
  });

  it('drives the canvas size selector', async () => {
    const user = userEvent.setup();
    const anim = makeAnim();
    const onCanvasSizeChange = vi.fn();
    render(
      <StudioControls
        anim={anim}
        strokeCount={5}
        mode="animation"
        showGrid
        showGhost
        onToggleGrid={vi.fn()}
        onToggleGhost={vi.fn()}
        canvasSize="medium"
        onCanvasSizeChange={onCanvasSizeChange}
      />,
    );

    await user.click(screen.getByRole('button', { name: /small/i }));
    expect(onCanvasSizeChange).toHaveBeenCalledWith('small');
  });

  it('calls transport callbacks', async () => {
    const user = userEvent.setup();
    const anim = makeAnim({ isPlaying: true });
    render(<StudioControls anim={anim} {...baseProps} />);

    // playing → the primary button is "Pause"
    await user.click(screen.getByRole('button', { name: 'Pause' }));
    expect(anim.toggle).toHaveBeenCalled();

    await user.click(screen.getByRole('button', { name: /next/i }));
    expect(anim.next).toHaveBeenCalled();
    await user.click(screen.getByRole('button', { name: /previous/i }));
    expect(anim.prev).toHaveBeenCalled();
    await user.click(screen.getByRole('button', { name: /restart/i }));
    expect(anim.restart).toHaveBeenCalled();
  });

  it('toggles grid and ghost guides', async () => {
    const user = userEvent.setup();
    const anim = makeAnim();
    render(<StudioControls anim={anim} {...baseProps} />);

    expect(screen.getByRole('button', { name: /grid/i })).toHaveAttribute('aria-pressed', 'true');

    await user.click(screen.getByRole('button', { name: /ghost guide/i }));
    expect(baseProps.onToggleGhost).toHaveBeenCalledTimes(1);
    await user.click(screen.getByRole('button', { name: /grid/i }));
    expect(baseProps.onToggleGrid).toHaveBeenCalledTimes(1);
  });

  it('shows a "No stroke data" state and disables transport when empty', () => {
    const anim = makeAnim();
    render(
      <StudioControls
        anim={anim}
        {...baseProps}
        strokeCount={0}
        onToggleGrid={baseProps.onToggleGrid}
        onToggleGhost={baseProps.onToggleGhost}
      />,
    );

    expect(screen.getByText('No stroke data')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Play' })).toBeDisabled();
    expect(screen.getByRole('button', { name: /previous/i })).toBeDisabled();
  });

  it('hides transport in practice mode', () => {
    const anim = makeAnim();
    render(<StudioControls anim={anim} {...baseProps} mode="practice" />);

    expect(screen.queryByRole('button', { name: /previous/i })).toBeNull();
    expect(screen.getByText(/trace over the faint character/i)).toBeInTheDocument();
  });

  it('disables next when finished', () => {
    const anim = makeAnim({ isFinished: true, progress: 1, overallProgress: 1 });
    render(<StudioControls anim={anim} {...baseProps} />);
    expect(screen.getByRole('button', { name: /next/i })).toBeDisabled();
  });
});
