import {
  ALERT_SEVERITY_META,
  ATHLETIC_GOAL_LABELS,
  POSITION_LABELS,
  PROTOCOL_CATEGORY_LABELS,
  READINESS_STATUS_META,
  USER_ROLE_LABELS,
} from '@/utils/arabicLabels';
import { clamp, extractApiErrorMessage, formatTimeShort } from '@/utils/formatters';

describe('Arabic labels and formatters', () => {
  it('provides Arabic labels for all core enums', () => {
    expect(USER_ROLE_LABELS.player).toBe('لاعب');
    expect(USER_ROLE_LABELS.coach).toBe('مدرب');
    expect(POSITION_LABELS.CM).toContain('CM');
    expect(ATHLETIC_GOAL_LABELS.recovery).toBeTruthy();
    expect(PROTOCOL_CATEGORY_LABELS.post_match).toBe('بعد المباراة');
    expect(READINESS_STATUS_META.optimal.label).toBe('جاهزية مثالية');
    expect(ALERT_SEVERITY_META.critical.label).toBe('حرج');
  });

  it('extracts FastAPI/Pydantic validation errors cleanly', () => {
    const fastapi422 = {
      response: {
        data: {
          detail: [{ loc: ['body', 'sleep_hours'], msg: 'Input should be <= 24' }],
        },
      },
    };
    expect(extractApiErrorMessage(fastapi422)).toBe('sleep_hours: Input should be <= 24');
    expect(extractApiErrorMessage({ response: { data: { detail: 'Profile not found' } } })).toBe(
      'Profile not found'
    );
  });

  it('formats time and clamps numbers accurately', () => {
    expect(formatTimeShort('08:00:00')).toBe('08:00');
    expect(clamp(120, 0, 100)).toBe(100);
    expect(clamp(-5, 0, 100)).toBe(0);
  });
});
