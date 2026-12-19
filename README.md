# نظام إدارة الموارد البشرية (HR System)

نظام متكامل لإدارة الموارد البشرية، مبني باستخدام:

- **Frontend:** Angular 22 + Bootstrap + ngx-translate
- **Backend:** NestJS REST API
- **Database:** PostgreSQL 16 + TypeORM
- **Authentication:** JWT
- **Languages:** العربية والإنجليزية مع دعم RTL/LTR

## هيكل المشروع

```text
HR System/
├── front/              # Angular Frontend
├── back/               # NestJS Backend
├── docker-compose.yml  # PostgreSQL
├── .env.example        # مثال إعدادات Docker
└── README.md
```

## المتطلبات

تأكد من تثبيت:

- Node.js
- npm
- Docker Desktop
- Git (اختياري)

## التشغيل المحلي

### 1. إعداد قاعدة البيانات

أنشئ ملف `.env` في المجلد الرئيسي للمشروع، بجانب `docker-compose.yml`:

```env
POSTGRES_USER=hr
POSTGRES_PASSWORD=CHANGE_ME_TO_A_STRONG_PASSWORD
POSTGRES_DB=hr_system
```

استخدم كلمة المرور نفسها الموجودة في إعداد الاتصال بقاعدة البيانات داخل `back/.env`.

ثم شغّل PostgreSQL:

```bash
docker compose up -d
```

قاعدة البيانات تعمل على المنفذ `5435` في الجهاز، والمنفذ `5432` داخل الحاوية.

### 2. إعداد Backend

انتقل إلى مجلد Backend:

```bash
cd back
```

أنشئ ملف `.env` اعتمادًا على `.env.example`، واضبط متغيرات البيئة المطلوبة، خصوصًا:

- `DATABASE_URL`
- `JWT_SECRET`
- `PORT`
- `CORS_ORIGIN`
- `APP_TZ`

مثال اتصال قاعدة البيانات:

```env
DATABASE_URL=postgresql://hr:YOUR_PASSWORD@127.0.0.1:5435/hr_system
PORT=3001
CORS_ORIGIN=http://localhost:4200
APP_TZ=Asia/Amman
```

ضع كلمة مرور قاعدة البيانات الفعلية بدل `YOUR_PASSWORD`، واستخدم قيمة عشوائية طويلة لـ `JWT_SECRET`.

ثم نفّذ:

```bash
npm install
npm run seed
npm run start:dev
```

عنوان Backend:

`http://localhost:3001/api`

### 3. إعداد Frontend

افتح Terminal جديدًا:

```bash
cd front
npm install
npm start
```

عنوان Frontend:

`http://localhost:4200`

عنوان API مضبوط في:

`front/src/app/core/config.ts`

## حسابات التجربة

الحسابات التالية تُنشأ بواسطة Seed:

| الدور | البريد الإلكتروني | كلمة المرور |
|---|---|---|
| HR | sara.ali@company.com | Hr@12345 |
| Employee | ahmad.mohammad@company.com | Emp@12345 |

بقية الموظفين يستخدمون كلمة المرور التجريبية `Emp@12345`.

الموظفون غير النشطين لا يستطيعون تسجيل الدخول.

**تنبيه:** هذه حسابات تجريبية للتطوير المحلي فقط، ويجب تغييرها أو حذفها قبل نشر النظام.

## الميزات الرئيسية

### المصادقة والصلاحيات
- تسجيل الدخول باستخدام JWT.
- دعم أدوار HR وEmployee.
- حماية الواجهة باستخدام `authGuard` و`hrGuard`.
- حماية API باستخدام `JwtAuthGuard` و`RolesGuard`.

### إدارة الموظفين
- عرض الموظفين.
- البحث والفلترة حسب القسم والحالة.
- ترقيم الصفحات.
- إضافة وتعديل وحذف الموظفين.
- إنشاء حساب دخول للموظف ضمن عملية الإضافة نفسها.
- توليد الرقم الوظيفي تلقائيًا بصيغة `EMP-###`.

### إدارة الأقسام
- إضافة الأقسام وتعديلها وحذفها.
- منع حذف القسم الذي يحتوي على موظفين.

### الحضور والانصراف
- تسجيل الحضور والانصراف.
- احتساب التأخير بعد الساعة 09:15.
- عرض السجلات الشهرية.
- متابعة حضور الموظفين حسب اليوم والقسم.

### الإجازات
- طلب إجازة سنوية أو مرضية أو بدون راتب أو من نوع آخر.
- رصيد سنوي افتراضي 21 يومًا.
- منع تداخل الإجازات.
- موافقة HR على الطلبات أو رفضها مع إضافة ملاحظة.
- منع المستخدم من مراجعة طلبه الخاص.

### الرواتب
- إنشاء كشوف رواتب شهرية.
- منع تكرار إنشاء كشف الشهر نفسه.
- تعديل العلاوات والخصومات.
- عرض كشوف الرواتب للموظفين وطباعتها.

معادلة صافي الراتب:

```text
Net Salary =
Basic Salary
+ Allowances
- Social Security (7.5%)
- Unpaid Leave Deduction
- Other Deductions
```

### لوحة التحكم
- إحصائيات الحضور.
- توزيع الموظفين حسب الأقسام.
- طلبات الإجازات المعلقة.
- آخر كشوف الرواتب.
- لوحة خاصة بالموظف تعرض رصيد الإجازات وآخر راتب والحضور.

### تعدد اللغات
- العربية والإنجليزية.
- دعم RTL وLTR.
- ترجمة رسائل أخطاء API إلى العربية.

## قواعد العمل

- أسبوع العمل: الأحد إلى الخميس.
- الجمعة والسبت عطلة.
- المنطقة الزمنية الافتراضية: `Asia/Amman`.
- التأخير يُحتسب بعد الساعة 09:15.
- خصم الإجازة بدون راتب:

```text
Unpaid Leave Deduction =
Monthly Salary / Working Days in Month
* Unpaid Leave Days
```

- لا يمكن إنشاء رواتب لشهر مستقبلي.

## API Endpoints

جميع المسارات تبدأ بالبادئة `/api`.

| Method | Endpoint | الصلاحية |
|---|---|---|
| POST | `/auth/login` | عام |
| GET | `/auth/me` | مستخدم مسجل |
| POST | `/auth/change-password` | مستخدم مسجل |
| GET/POST/PATCH/DELETE | `/employees` | HR |
| GET | `/employees/me` | مستخدم مسجل |
| GET | `/departments` | مستخدم مسجل |
| POST/PATCH/DELETE | `/departments` | HR |
| GET | `/job-titles` | مستخدم مسجل |
| POST | `/attendance/check-in` | مستخدم مسجل |
| POST | `/attendance/check-out` | مستخدم مسجل |
| GET | `/attendance/today` | مستخدم مسجل |
| GET | `/attendance/my` | مستخدم مسجل |
| GET | `/attendance` | HR |
| POST | `/leaves` | مستخدم مسجل |
| GET | `/leaves/my` | مستخدم مسجل |
| GET | `/leaves/balance` | مستخدم مسجل |
| GET | `/leaves` | HR |
| PATCH | `/leaves/:id/review` | HR |
| DELETE | `/leaves/:id` | مستخدم مسجل (طلباته) |
| GET | `/payroll/my` | مستخدم مسجل |
| POST | `/payroll/generate` | HR |
| GET | `/payroll` | HR |
| PATCH | `/payroll/:id` | HR |
| GET | `/dashboard` | حسب الدور |

## قاعدة البيانات وMigrations

تتم إدارة مخطط قاعدة البيانات باستخدام TypeORM Migrations.

لا يتم الاعتماد على `synchronize` في إدارة مخطط قاعدة البيانات.

لتوليد Migration جديد:

```bash
cd back
npm run migration:generate -- src/database/migrations/Name
```

تُطبّق الـ Migrations عند تشغيل API وفق إعدادات المشروع.

## ملاحظات التطوير

- يستخدم المشروع TypeORM لإدارة قاعدة البيانات.
- المسميات الوظيفية متاحة للقراءة حاليًا، وتُجهز بياناتها من Seed.
- المشروع لا يتضمن حاليًا:
  - Refresh Tokens.
  - Rate Limiting لتسجيل الدخول.
  - اختبارات آلية شاملة.
  - رفع صور الموظفين.

