# Precision Enforcer for Claude Code

## العربية

هذه الإضافة تعالج مشكلة عدم التزام النموذج بالتعليمات عبر ثلاث طبقات مستقلة:

1. **Output Style مفروض:** يضع سياسة الاختصار في system prompt مع إبقاء تعليمات البرمجة الأصلية.
2. **تعزيز كل دور:** يحقن الوضع والميزانية قبل كل رد، فيقاوم انجراف التعليمات وبعد الـcompaction.
3. **بوابة Stop حتمية:** تفحص النص النهائي محليًا. إذا خالف الميزانية أو احتوى حشوًا واضحًا، تمنع الإنهاء مرة واحدة وتطلب إعادة الصياغة.

هذا أقوى من Skill منفردة، لكنه لا يجعل النموذج حتميًا بالكامل. المدقق يستطيع فرض حدود قابلة للقياس؛ لا يستطيع إثبات أن كل معنى مهم محفوظ. لذلك تبقى قواعد الدقة والأمان في system prompt.

```mermaid
flowchart LR
    U[User prompt] --> R[UserPromptSubmit reinforcement]
    R --> S[Session mode state]
    S --> P[Forced system output style]
    P --> C[Claude composes response]
    C --> G{Deterministic Stop gate}
    G -->|Pass| O[Deliver response]
    G -->|Violation| X[Return precise correction]
    X --> C
    C -->|Second stop| O
```

تسمح البوابة بمحاولة تصحيح واحدة فقط، ثم تفشل بشكل مفتوح لمنع حلقة لا نهائية.

### التثبيت من الـMarketplace

```text
/plugin marketplace add https://github.com/D0shi-Eng/precision-enforcer-for-claude-code.git
/plugin install precision-enforcer@doshi-precision-tools
```

### التثبيت التجريبي

يتطلب Claude Code 2.1.128 أو أحدث لتحميل ZIP مباشرة:

```powershell
claude --plugin-dir "C:\path\to\precision-enforcer-plugin.zip"
```

يمكن أيضًا فك الضغط وتشغيل:

```powershell
claude --plugin-dir "C:\path\to\precision-enforcer"
```

عند وجود إضافة أخرى تفرض Output Style أو تفحص حدث Stop نفسه، عطّلها أثناء الاختبار حتى لا تتنافس السياسات.

### الأوامر

- `/precision-enforcer:precision adaptive`
- `/precision-enforcer:precision compact`
- `/precision-enforcer:precision minimal`
- `/precision-enforcer:precision budget 300`
- `/precision-enforcer:precision off`

الوضع الافتراضي عند تفعيل الإضافة هو `adaptive`. يستمر الاختيار داخل الجلسة فقط.

## English

This plugin improves instruction adherence through three layers: a forced system-level output style, per-turn reinforcement, and a deterministic Stop gate. The gate checks conversational prose locally and allows one correction attempt, avoiding infinite loops.

The prose budget excludes fenced code. Safety, authorization, exact errors, evidence scope, and user-facing artifacts must not be damaged to meet a limit.

## State and files

The plugin stores only the selected mode and numeric budget in:

`$CLAUDE_CONFIG_DIR/.precision-enforcer/sessions/`

It does not store prompts, responses, credentials, or tool output. Disable the plugin to remove the forced output style and hooks.

## Local verification

The plugin has no package dependencies. Run its deterministic tests with:

```powershell
node --test tests/policy.test.mjs
```
