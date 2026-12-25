// @vitest-environment jsdom
import { expect, it } from 'vitest';
import { render } from '@testing-library/react';
import { GroupLabel } from '../components/GroupLabel';
import { splitGroupName } from '../utils/groupIcon';

it('keeps the selected icon when a group is renamed', () => {
  const original = splitGroupName('🤖 AI 创作与接口');
  const renamed = original.prefix + '创作';
  expect(splitGroupName(renamed).Icon).toBe(original.Icon);
  const { container } = render(<GroupLabel name={renamed} />);
  expect(container.textContent).toBe('创作');
  expect(container.querySelectorAll('svg')).toHaveLength(1);
});

it('preserves ordinary names and unrecognized prefixes', () => {
  for (const name of ['工作', 'AI 创作与接口', '📚 学习', '🎬']) {
    expect(splitGroupName(name).label).toBe(name);
  }
});
