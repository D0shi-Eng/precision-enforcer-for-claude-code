<p align="center"><img src="docs/assets/banner.svg" alt="Precision Enforcer for Claude Code" width="100%"></p>

# Precision Enforcer لـ Claude Code

العربية · [English](README.md)

![Tests](https://img.shields.io/badge/tests-22%2F22_passing-2ea44f)
![Claude Code Plugin](https://img.shields.io/badge/Claude_Code-Plugin-6B4EFF)
![No dependencies](https://img.shields.io/badge/runtime_dependencies-0-2ea44f)
[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](LICENSE)

**حشو أقل. إشارة أوضح. الأمان نفسه.**

Precision Enforcer إضافة دفاعية متعددة الطبقات لـClaude Code، صُممت لمن يريد إجابات موجزة من دون خسارة الأدلة أو القيود أو الأخطاء الدقيقة أو تحذيرات الأمان أو نطاق التحقق الحقيقي.

لا تعتمد الإضافة على تذكير داخل `SKILL.md` واحد. بل تجمع بين Output Style مفروض، وتعزيز للسياسة قبل كل رد، وبوابة Stop حتمية تعمل محليًا. لذلك تكون أكثر مقاومة لانجراف التعليمات وضغط السياق في الجلسات الطويلة.

> [!IMPORTANT]
> تحسّن الإضافة الالتزام القابل للقياس، لكنها لا تحوّل النموذج الاحتمالي إلى نظام حتمي كامل، ولا تستطيع إثبات أن كل معنى مهم قد حُفظ.

## لماذا تستخدمها؟

الإجابة الأطول ليست دائمًا الأفضل. في العمل الهندسي قد يخفي الحشو القرار أو الدليل أو العائق أو الخطر الحقيقي. هدف الإضافة هو رفع **قيمة القرار مقابل كل توكن** مع حماية:

- الصحة والأمان وحدود الصلاحيات؛
- الأوامر والمسارات والمعرّفات والأخطاء والأرقام والشروط الدقيقة؛
- الأدلة والوصف الصادق لما تم التحقق منه؛
- تحديثات التقدم الضرورية والعوائق الحقيقية؛
- المخرجات المطلوبة مثل الكود والتقارير والمراجعات والمستندات.

## كيف تعمل؟

```mermaid
flowchart LR
    U[طلب المستخدم] --> R[تعزيز السياسة قبل كل رد]
    R --> M[(وضع الجلسة والميزانية)]
    M --> P[Output Style مفروض]
    P --> C[إنشاء الرد]
    C --> G{بوابة Stop حتمية}
    G -->|ناجح| O[تسليم الرد]
    G -->|مخالفة| X[طلب تصحيح محدد]
    X --> C
    C -->|المحاولة الثانية: مرور آمن| O
```

| الطبقة | وظيفتها | سبب وجودها |
|---|---|---|
| Output Style مفروض | يضع سياسة الرد في مستوى system prompt مع إبقاء تعليمات البرمجة الأصلية | أقوى وأكثر ثباتًا من تذكير المستخدم |
| Hook عند `UserPromptSubmit` | يعيد حقن الوضع والميزانية قبل كل رد | يقاوم نسيان التعليمات وCompaction |
| Hook عند `Stop` | يفحص طول النثر وبدايات الحشو والفقرات المكررة محليًا | يفرض شروطًا قابلة للقياس بدل الاعتماد على تقييم النموذج لنفسه |
| مانع الحلقة | يسمح بمحاولة تصحيح واحدة فقط | يمنع حلقات Stop غير المنتهية |

كل الفحوص محلية، ولا توجد حزم تشغيل خارجية أو اتصالات شبكة.

## التثبيت

### الطريقة الموصى بها: Marketplace

اختر **طريقة واحدة** مما يلي. الأوامر التي تبدأ بـ`/` تعمل داخل جلسة Claude Code التفاعلية فقط، ولا تُلصق مباشرة في PowerShell.

#### من PowerShell أو Command Prompt أو الطرفية

```powershell
claude plugin marketplace add https://github.com/D0shi-Eng/precision-enforcer-for-claude-code.git
claude plugin install precision-enforcer@doshi-precision-tools
```

#### من داخل Claude Code

شغّل Claude Code أولًا بالأمر `claude`، ثم اكتب داخله:

```text
/plugin marketplace add https://github.com/D0shi-Eng/precision-enforcer-for-claude-code.git
/plugin install precision-enforcer@doshi-precision-tools
/reload-plugins
```

استخدام رابط HTTPS الكامل يمنع مشكلة إعداد SSH host key في أجهزة Windows الجديدة. لا تضع `\` قبل `@`. أعد تشغيل Claude Code إذا لم يتفعّل Output Style في الجلسة الحالية.

### تجربة لجلسة واحدة

```powershell
git clone https://github.com/D0shi-Eng/precision-enforcer-for-claude-code.git
claude --plugin-dir ".\precision-enforcer-for-claude-code\plugins\precision-enforcer"
```

ويمكن تنزيل `precision-enforcer-plugin-v1.0.1.zip` من GitHub Releases وتشغيله مباشرة باستخدام Claude Code 2.1.128 أو أحدث:

```powershell
claude --plugin-dir "C:\path\to\precision-enforcer-plugin-v1.0.1.zip"
```

راجع [دليل التثبيت الكامل](docs/INSTALLATION.ar.md) للترقية والإزالة وحل المشكلات ومنع التعارض.

## الأوضاع والأوامر

```text
/precision-enforcer:precision adaptive
/precision-enforcer:precision compact
/precision-enforcer:precision minimal
/precision-enforcer:precision budget 300
/precision-enforcer:precision off
```

| الوضع | ميزانية النثر | الاستخدام الأنسب |
|---|---:|---|
| `adaptive` | 420 كلمة | العمل الهندسي اليومي — الافتراضي |
| `compact` | 250 كلمة | التنفيذ والمراجعة المركّزان |
| `minimal` | 100 كلمة | التأكيدات والأسئلة المحدودة |
| `budget N` | من 50 إلى 1500 | تحكم صريح خلال الجلسة |
| `off` | معطلة | الكتابة الطويلة أو اختبارات المقارنة |

الميزانية تخص النثر الحواري، ولا تشمل الكود داخل fenced blocks أو المستند الذي طلب المستخدم إنشاءه. يستمر الاختيار خلال الجلسة الحالية فقط.

## رسم حالات الرد

```mermaid
stateDiagram-v2
    [*] --> SCOPE
    SCOPE --> ACQUIRE: تحديد النتيجة والخطر والدليل
    ACQUIRE --> COMPOSE: توفر دليل كاف للقرار التالي
    COMPOSE --> AUDIT: اكتمال الإجابة
    AUDIT --> COMPOSE: إزالة الحشو أو استعادة معنى مهم
    AUDIT --> SEND: رد دقيق وآمن ومدعوم
    SEND --> [*]
```

1. **SCOPE:** تحديد النتيجة والجمهور والقيود ومستوى الدليل والخطر.
2. **ACQUIRE:** جمع ما يلزم للقرار الآمن التالي فقط.
3. **COMPOSE:** البدء بالنتيجة ثم الدليل الحاسم والإجراء المطلوب.
4. **AUDIT:** حذف التكرار مع إبقاء التفاصيل التقنية والأمنية الدقيقة.
5. **SEND:** التوقف عندما لا تضيف الجملة التالية تغييرًا في القرار أو الثقة أو النطاق أو الخطر.

راجع [شرح المعمارية](docs/ARCHITECTURE.ar.md) لمعرفة حدود المكونات وسلوك الفشل.

## الخصوصية والأمان

الإضافة:

- تقرأ مدخلات Hooks القياسية من `stdin`؛
- تقرأ الرسالة النهائية التي يرسلها Claude Code إلى حدث Stop؛
- تخزن فقط معرّف الجلسة والوضع والميزانية الرقمية ووقت التحديث؛
- لا تخزن الطلبات أو الردود أو المحادثات أو بيانات الدخول أو الأسرار أو مخرجات الأدوات؛
- لا تستخدم الشبكة، ولا تثبت تبعيات، ولا تشغّل عمليات فرعية، ولا تعدّل ملفات المشروع، ولا تحذف بيانات؛
- تفشل بشكل مفتوح عند تلف المدخل أو حدوث خطأ داخلي، فلا توقف العمل بصورة مفاجئة.

اقرأ [سياسة الأمان](SECURITY.md) قبل تفعيل أي إضافة تستخدم Hooks.

## التحقق محليًا

المتطلب الوحيد هو Node.js 18 أو أحدث، ولا حاجة إلى تثبيت تبعيات.

```powershell
npm test
npm run check
claude plugin validate .\plugins\precision-enforcer
claude plugin validate .
```

اجتاز الإصدار `v1.0.3` جميع الاختبارات الـ22 (10 للسياسة، و6 لدورة حياة Hooks، و6 لمتانة الإدخال والحالة)، وفحوص الصياغة الثمانية لملفات JavaScript، والتحقق الرسمي لأداة Claude Code من الـMarketplace والإضافة. التفاصيل في [تدقيق الإصدار](plugins/precision-enforcer/AUDIT.md).

## خريطة المستودع

```text
.
├── .claude-plugin/marketplace.json   # تعريف Marketplace
├── plugins/precision-enforcer/
│   ├── .claude-plugin/plugin.json    # تعريف الإضافة
│   ├── output-styles/                # السياسة المفروضة
│   ├── hooks/                        # التعزيز وبوابة Stop
│   ├── lib/                          # منطق السياسة والحالة المحدودة
│   ├── skills/precision/             # أمر تغيير الوضع
│   └── tests/                        # اختبارات حتمية
├── docs/                             # المعمارية والتثبيت
└── .github/                          # الاختبارات الآلية وقوالب المساهمة
```

## التوافق والتعارضات

- مصممة لـClaude Code على Windows وmacOS وLinux.
- تحميل ZIP مباشرة يتطلب Claude Code 2.1.128 أو أحدث.
- يجب توفر Node.js لتشغيل Hooks المحلية.
- أثناء المقارنة عطّل أي إضافة أخرى تفرض Output Style أو تفحص حدث Stop نفسه، لأن السياسات المتنافسة قد تعطي نتائج مربكة.

## المساهمة والترخيص

راجع [CONTRIBUTING.md](CONTRIBUTING.md) قبل إرسال Pull Request، وحافظ على سياسة عدم الاتصال بالشبكة وعدم إضافة تبعيات تشغيلية. المشروع مرخص وفق [MIT](LICENSE)، وهو تنفيذ أصلي صُمم خصيصًا لفرض استجابات Claude Code دقيقة ومحلية وقابلة للقياس.
