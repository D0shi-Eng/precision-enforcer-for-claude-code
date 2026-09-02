# التثبيت والتشغيل

العربية · [English](INSTALLATION.md)

## المتطلبات

- تثبيت Claude Code وتشغيله بصورة صحيحة.
- توفر Node.js 18 أو أحدث في `PATH`.
- Claude Code 2.1.128 أو أحدث عند تشغيل ZIP مباشرة.

## التثبيت الدائم الموصى به

1. افتح Claude Code.
2. أضف المستودع كـMarketplace:

   ```text
   /plugin marketplace add D0shi-Eng/precision-enforcer-for-claude-code
   ```

3. ثبّت الإضافة:

   ```text
   /plugin install precision-enforcer@doshi-precision-tools
   ```

4. أعد تشغيل Claude Code إذا طلب ذلك أو إذا لم يظهر تأثير Output Style في الجلسة الحالية.
5. ثبّت الوضع الافتراضي:

   ```text
   /precision-enforcer:precision adaptive
   ```

## التجربة المؤقتة

### من المصدر

```powershell
git clone https://github.com/D0shi-Eng/precision-enforcer-for-claude-code.git
claude --plugin-dir ".\precision-enforcer-for-claude-code\plugins\precision-enforcer"
```

### من ملف الإصدار

نزّل `precision-enforcer-plugin-v1.0.0.zip` من Releases ثم نفّذ:

```powershell
claude --plugin-dir "C:\path\to\precision-enforcer-plugin-v1.0.0.zip"
```

تستمر هذه التجربة طوال جلسة Claude Code التي شغلتها، وهي مناسبة للمقارنة المباشرة.

## اختيار الوضع المناسب

- ابدأ بـ`adaptive` للعمل الهندسي المعتاد.
- استخدم `compact` إذا بقيت الردود أطول مما تحتاج.
- استخدم `minimal` للمهام المحدودة فقط؛ وقد تتجاوز الإضافة 100 كلمة عندما يتطلب الأمان ذلك.
- استخدم `budget N` عندما يكون لديك حد محدد في فريقك أو سير عملك.
- استخدم `off` للكتابة الطويلة أو لمقارنة Claude من دون الإضافة.

## الترقية

حدّث Marketplace والإضافة من واجهة `/plugin` داخل Claude Code. راجع `CHANGELOG.md` و`SECURITY.md` قبل اعتماد أي إصدار رئيسي جديد.

## التعطيل أو الإزالة

افتح `/plugin`، واختر `precision-enforcer`، ثم عطّلها أو أزلها. أعد تشغيل Claude Code لإزالة Output Style المفروض من الجلسة الحالية.

لا تحتوي حالة الجلسة على نص المحادثة. وإذا أردت حذفها يدويًا بعد إزالة الإضافة فمكانها:

```text
$CLAUDE_CONFIG_DIR/.precision-enforcer/sessions/
```

لا تحذف المجلد أثناء معالجة Claude Code لطلب نشط.

## حل المشكلات

### الأمر غير موجود

- تأكد من تفعيل الإضافة داخل `/plugin`.
- أعد تشغيل Claude Code بعد التثبيت.
- استخدم الاسم الكامل: `/precision-enforcer:precision adaptive`.

### الردود ما زالت طويلة

- اختر `compact` أو ميزانية مخصصة.
- تحقق من عدم وجود إضافة أخرى تفرض Output Style منافسًا.
- تذكر أن fenced code والمستندات المطلوبة مستبعدة عمدًا من ميزانية النثر الحواري.

### تكرار محاولات التصحيح

تسمح البوابة بمحاولة تصحيح واحدة فقط لكل رد. إن بدا السلوك متكررًا، عطّل Hooks الأخرى التي تعمل عند Stop ثم اختبر هذه الإضافة وحدها.

### Hooks لا تعمل

تأكد من أن `node --version` يعمل داخل الطرفية نفسها التي تشغّل منها Claude Code، ثم نفّذ أوامر الاختبار والتحقق الموجودة في README.

