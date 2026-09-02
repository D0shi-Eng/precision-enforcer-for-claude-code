# Security Policy | سياسة الأمان

## English

Precision Enforcer executes local Claude Code hooks, so its security boundary matters even though the codebase is small.

### Supported versions

Security fixes are provided for the latest released major version.

### Reporting a vulnerability

Please use GitHub's **Security → Report a vulnerability** flow for this repository. Do not open a public issue for unpatched vulnerabilities. Include the affected version, reproduction steps, impact, and any suggested mitigation. Remove secrets and private conversation content from reports.

### Security posture

- Zero runtime package dependencies.
- No network calls or remote telemetry.
- No subprocess spawning from plugin JavaScript.
- No project-file modification or deletion.
- No persistence of prompts, responses, transcripts, secrets, or tool output.
- Bounded, schema-validated session state only.
- Fail-open hook errors and a one-attempt Stop correction guard.

Review the implementation under `plugins/precision-enforcer/hooks/` and `plugins/precision-enforcer/lib/` before enabling it in a sensitive environment.

## العربية

تشغّل Precision Enforcer Hooks محلية داخل Claude Code؛ لذلك تبقى حدودها الأمنية مهمة رغم صغر قاعدة الكود.

### الإصدارات المدعومة

تُقدّم إصلاحات الأمان لأحدث إصدار رئيسي منشور.

### الإبلاغ عن ثغرة

استخدم المسار **Security → Report a vulnerability** في GitHub. لا تفتح Issue عامة لثغرة لم تُصلح بعد. أرفق الإصدار المتأثر، وخطوات إعادة المشكلة، والأثر، والحل المقترح إن وجد، واحذف الأسرار ومحتوى المحادثات الخاصة من البلاغ.

### الوضع الأمني

- لا توجد تبعيات تشغيلية خارجية.
- لا اتصالات شبكة ولا Telemetry.
- لا تشغيل لعمليات فرعية من كود الإضافة.
- لا تعديل أو حذف لملفات المشروع.
- لا حفظ للطلبات أو الردود أو المحادثات أو الأسرار أو مخرجات الأدوات.
- حالة جلسة محدودة ومتحقق من بنيتها فقط.
- أخطاء Hooks تمر بشكل مفتوح، ومحاولة تصحيح Stop محدودة بواحدة.

راجع الملفات داخل `plugins/precision-enforcer/hooks/` و`plugins/precision-enforcer/lib/` قبل التفعيل في بيئة حساسة.

