import { expect, it } from 'vitest';
import { durationLabel, pendingReply, responseLabel, overdue } from '../ui';

const now = Date.parse('2026-12-12T10:00:00Z');
const open = { responseDueAt: '2026-12-12T11:00:00', dueAt: '2026-12-12T14:00:00' };
it('separates first reply and resolution deadlines', () => {
  expect(responseLabel(open, now)).toBe('Reply in 1h 0m');
  expect(overdue(open, now)).toBe(false);
  expect(overdue(open, now + 7200000)).toBe(true);
  expect(pendingReply(open)).toBe(true);
});
it('does not classify old or closed tickets as waiting for a reply', () => {
  expect(pendingReply({})).toBe(false);
  expect(pendingReply({ ...open, resolvedAt: open.dueAt })).toBe(false);
});
it('preserves on-time and late replies after the deadline', () => {
  expect(responseLabel({ ...open, firstResponseAt: open.responseDueAt }, now)).toBe('Replied on time');
  expect(responseLabel({ ...open, firstResponseAt: open.dueAt }, now)).toBe('Late reply');
});
it('shows short resolutions in minutes', () => {
  expect(durationLabel(2 / 60)).toBe('2 min');
});
