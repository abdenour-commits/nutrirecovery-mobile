export function formatDateAr(isoDate?: string | null): string {
  if (!isoDate) return '—';
  const parsed = new Date(isoDate);
  if (Number.isNaN(parsed.getTime())) return isoDate;
  return parsed.toLocaleDateString('ar-DZ', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  });
}

export function formatTimeShort(value?: string | null): string {
  if (!value) return '—';
  if (/^\d{2}:\d{2}/.test(value)) {
    return value.slice(0, 5);
  }
  const parsed = new Date(value);
  if (Number.isNaN(parsed.getTime())) return value;
  return parsed.toLocaleTimeString('ar-DZ', {
    hour: '2-digit',
    minute: '2-digit',
    hour12: false,
  });
}

export function getGreetingAr(): string {
  const hour = new Date().getHours();
  if (hour < 12) return 'صباح النشاط والجاهزية';
  if (hour < 18) return 'طاب مساؤك أيها البطل';
  return 'مساء الاستشفاء المتوازن';
}

export function todayIsoDate(): string {
  return new Date().toISOString().slice(0, 10);
}

export function nowIsoTime(): string {
  return new Date().toTimeString().slice(0, 8);
}

export function clamp(val: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, val));
}

export function extractApiErrorMessage(error: unknown): string {
  if (typeof error === 'string') return error;
  if (error && typeof error === 'object') {
    const errObj = error as {
      response?: { data?: { detail?: unknown; message?: string }; status?: number };
      message?: string;
    };
    const detail = errObj.response?.data?.detail;
    if (typeof detail === 'string') return detail;
    if (Array.isArray(detail) && detail.length > 0) {
      return detail
        .map((item: { loc?: (string | number)[]; msg?: string }) => {
          const field = item.loc ? item.loc[item.loc.length - 1] : '';
          return field ? `${field}: ${item.msg ?? 'قيمة غير صالحة'}` : (item.msg ?? 'خطأ في التحقق');
        })
        .join('\n');
    }
    if (errObj.response?.data?.message) return errObj.response.data.message;
    if (errObj.message) return errObj.message;
  }
  return 'حدث خطأ غير متوقع أثناء الاتصال بالخادم';
}
