# NutriRecovery Performance — Mobile App (React Native / Expo)

تطبيق الهاتف المحمول الرسمي لمنصة **NutriRecovery Performance** باللغة العربية (دعم كامل لاتجاه اليمين إلى اليسار RTL)، والمخصص للاعبي كرة القدم والمدربين وأخصائيي الاستشفاء والتغذية الرياضية.

## 1. نظرة عامة على المشروع

يمثل التطبيق الواجهة المحمولة المتكاملة مع الواجهة البرمجية الخلفية (`https://wassim-memoire.vercel.app/`)، ويغطي جميع الأنظمة الخمسة للمنصة بالإضافة إلى وحدة المكملات الذكية (BetterFit) وفحص قاعدة البيانات:

- **المصادقة والفرق والمواسم**: تسجيل الدخول/إنشاء حساب، مصادقة JWT / Dev Token، إدارة الملف الشخصي، إنشاء الفرق والمواسم وإسناد اللاعبين.
- **النظام 1 — بروتوكولات الاستشفاء العضلي**: تصفح البروتوكولات حسب التصنيف، إنشاء وتعديل البروتوكولات، وتوليد ومتابعة وصفات الاستشفاء اليومية.
- **النظام 2 — التغذية الرياضية والترطيب**: الملف الغذائي للاعب، المساعد الغذائي حسب الحصة، مراجعة وتعديل المدرب، وتسجيل السوائل اليومي.
- **النظام 3 — مختبر الأداء والملف الرقمي للموسم**: تسجيل الحصص التدريبية وحساب الحمل الداخلي (sRPE AU)، المباريات، اختبارات المختبر الرقمي، وتحليلات الفيديو.
- **النظام 4 — النوم والجاهزية اليومية وإنذارات الإجهاد المبكر**: الفحص الصباحي (08:00)، حساب مؤشر الجاهزية الذكي، عرض المنحنيات، واعتماد تنبيهات الإجهاد.
- **الوحدة 4 — ذكاء المكملات (BetterFit)**: موسوعة المكملات المبنية على الأدلة، التفاعلات الدوائية، محرك الجرعة والتوقيت الذكي، تقييم الحاجة، وإسناد خطط المكملات.
- **النظام 5 — لوحات التحكم**: لوحة اللاعب، لوحة المدرب وتقييمات الدراسة التجريبية (Pilot Study)، ولوحة الأخصائي السريري.
- **التشخيص ومطابقة Supabase Auto-Map**: فحص الحالة `/health` وأدوات `/api/v1/automap/*`.

## 2. التقنيات المستخدمة

- **React Native (0.88) & Expo SDK 58** مع **TypeScript (Strict Mode)**
- **React Navigation v7** (Bottom Tabs + Native Stack)
- **Axios** مع معترضات (Interceptors) لإرفاق رمز Bearer JWT وتجديد الجلسة تلقائياً
- **TanStack React Query v5** لإدارة حالة الخادم والتحديث بالسحب (Pull-to-Refresh)
- **Zustand + Expo SecureStore / AsyncStorage** لحفظ الجلسة والملف النشط بأمان
- **Expo Google Fonts (`Cairo` + `Inter`)** والخطوط العربية مع دعم RTL (`I18nManager.forceRTL(true)`)
- **React Native SVG & Expo Linear Gradient** للرسوم البيانية ومؤشر الجاهزية الدائري والهوية البصرية العنابية والذهبية
- **Lucide React Native** للأيقونات

## 3. التثبيت والتشغيل

```bash
cd nutrirecovery-mobile
cp .env.example .env
npm install
```

### تشغيل التطبيق

```bash
# تشغيل خادم التطوير Expo
npm start

# تشغيل على Android
npm run android

# تشغيل على iOS (يتطلب macOS)
npm run ios

# تشغيل على الويب للمعاينة السريعة
npm run web
```

### التحقق والاختبارات

```bash
# فحص أنواع TypeScript
npm run typecheck

# تشغيل الاختبارات الآلية
npm test
```

## 4. إعداد الخادم الخلفي

يتم ضبط عنوان الخادم مركزياً في `src/config/env.ts` وعبر متغير البيئة:

```env
EXPO_PUBLIC_API_BASE_URL=https://wassim-memoire.vercel.app
```

كما تتوفر إعدادات احتياطية في `app.json` تحت `expo.extra.apiBaseUrl`.

## 5. هيكل المشروع

```text
nutrirecovery-mobile/
├── App.tsx
├── app.json
├── babel.config.js
├── tsconfig.json
├── jest.config.js
├── .env.example
├── API_COVERAGE.md
├── __tests__/
└── src/
    ├── api/
    │   ├── client.ts
    │   ├── endpoints.ts
    │   └── services/
    ├── components/
    │   ├── charts/
    │   ├── common/
    │   └── forms/
    ├── config/
    ├── navigation/
    ├── screens/
    │   ├── auth/
    │   ├── dashboard/
    │   ├── dashboards/
    │   ├── nutrition/
    │   ├── performance/
    │   ├── profile/
    │   ├── protocols/
    │   ├── recovery/
    │   ├── supplements/
    │   └── system/
    ├── store/
    ├── theme/
    ├── types/
    └── utils/
```
