import {
  AlertSeverity,
  AthleticGoal,
  EvidenceGrade,
  FootballPosition,
  ProtocolCategory,
  ReadinessStatus,
  SessionIntensity,
  TrainingPhase,
  UserRole,
} from '@/types/api';

export const USER_ROLE_LABELS: Record<UserRole, string> = {
  player: 'لاعب',
  coach: 'مدرب',
  specialist: 'أخصائي استشفاء / تغذية',
  admin: 'مدير النظام',
};

export const POSITION_LABELS: Record<FootballPosition, string> = {
  GK: 'حارس مرمى (GK)',
  CB: 'قلب دفاع (CB)',
  FB: 'ظهير (FB)',
  CDM: 'ارتكاز دفاعي (CDM)',
  CM: 'وسط ميدان (CM)',
  CAM: 'صانع ألعاب (CAM)',
  WINGER: 'جناح (WINGER)',
  ST: 'مهاجم صريح (ST)',
};

export const TRAINING_PHASE_LABELS: Record<TrainingPhase, string> = {
  pre_season: 'فترة الإعداد (ما قبل الموسم)',
  in_season: 'أثناء الموسم التنافسي',
  recovery: 'مرحلة الاستشفاء النشط',
  off_season: 'فترة الراحة (خارج الموسم)',
};

export const ATHLETIC_GOAL_LABELS: Record<AthleticGoal, string> = {
  performance: 'رفع الأداء البدني',
  muscle_gain: 'بناء الكتلة العضلية',
  fat_loss: 'تقليل نسبة الدهون',
  recovery: 'تسريع الاستشفاء العضلي',
  maintenance: 'الحفاظ على الجاهزية',
};

export const PROTOCOL_CATEGORY_LABELS: Record<ProtocolCategory, string> = {
  high_intensity_session: 'بعد حصة عالية الشدة',
  post_match: 'بعد المباراة',
  strength_training: 'بعد تدريب القوة',
  endurance_training: 'بعد تدريب التحمل',
  high_fatigue: 'حالة إجهاد مرتفع',
};

export const READINESS_STATUS_META: Record<
  ReadinessStatus,
  { label: string; color: string; bg: string }
> = {
  optimal: { label: 'جاهزية مثالية', color: '#22C55E', bg: 'rgba(34, 197, 94, 0.16)' },
  moderate: { label: 'جاهزية متوسطة', color: '#EAB308', bg: 'rgba(234, 179, 8, 0.16)' },
  caution: { label: 'حذر — حمل مراقب', color: '#FB923C', bg: 'rgba(251, 146, 60, 0.16)' },
  rest_recommended: { label: 'يُنصح بالراحة والاستشفاء', color: '#EF4444', bg: 'rgba(239, 68, 68, 0.18)' },
};

export const ALERT_SEVERITY_META: Record<
  AlertSeverity,
  { label: string; color: string; bg: string }
> = {
  low: { label: 'منخفض', color: '#38BDF8', bg: 'rgba(56, 189, 248, 0.15)' },
  medium: { label: 'متوسط', color: '#FACC15', bg: 'rgba(250, 204, 21, 0.15)' },
  high: { label: 'مرتفع', color: '#FB923C', bg: 'rgba(251, 146, 60, 0.16)' },
  critical: { label: 'حرج', color: '#EF4444', bg: 'rgba(239, 68, 68, 0.18)' },
};

export const SESSION_INTENSITY_LABELS: Record<SessionIntensity, string> = {
  low: 'منخفضة الشدة',
  moderate: 'متوسطة الشدة',
  high: 'عالية الشدة',
  match: 'يوم مباراة',
};

export const EVIDENCE_GRADE_LABELS: Record<EvidenceGrade, string> = {
  A: 'درجة A (دليل علمي قوي)',
  B: 'درجة B (دليل جيد)',
  C: 'درجة C (دليل أولي)',
  D: 'درجة D (غير كافٍ)',
};
