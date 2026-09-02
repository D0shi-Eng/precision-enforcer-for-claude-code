# Contributing | المساهمة

## English

Focused issues and pull requests are welcome.

1. Explain the user-visible problem and the intended policy behavior.
2. Keep runtime logic local, deterministic, dependency-free, and cross-platform.
3. Do not add network calls, telemetry, shell execution, destructive operations, or project mutation.
4. Add tests for every policy or lifecycle change.
5. Run:

   ```powershell
   npm test
   npm run check
   claude plugin validate .\plugins\precision-enforcer
   claude plugin validate .
   ```

6. Update English and Arabic documentation when behavior changes.

Prefer small pull requests with one clear purpose. Security reports must follow `SECURITY.md`, not public issues.

## العربية

نرحب بالـIssues والـPull Requests المحددة والواضحة.

1. اشرح المشكلة الظاهرة للمستخدم والسلوك المقصود للسياسة.
2. أبق منطق التشغيل محليًا وحتميًا وبلا تبعيات ومتوافقًا بين الأنظمة.
3. لا تضف شبكة أو Telemetry أو تنفيذ Shell أو عمليات حذف أو تعديل لملفات المشروع.
4. أضف اختبارًا لكل تغيير في السياسة أو دورة حياة Hooks.
5. نفّذ أوامر الاختبار والتحقق أعلاه.
6. حدّث التوثيق العربي والإنجليزي عندما يتغير السلوك.

يفضّل أن يكون كل Pull Request صغيرًا وله هدف واحد. اتبع `SECURITY.md` عند الإبلاغ الأمني ولا تستخدم Issue عامة.

