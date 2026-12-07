# Aha! Feature card standard

Every Aha! Feature card follows this structure, so that anyone (and Claude) can read it the same
way. The analyst fills it in Aha!; the developer copies the whole card and pastes it into Claude.

Rules:
- Keep the numbered headings exactly as below, in this order. Write "N/A — <reason>" when a
  section does not apply; never delete it.
- IDs are stable: `R1`, `BR1`, `Q1`. Never renumber; mark removed items as `(removed)`. Specs,
  tests and the Aha! summary refer to them.
- Plain text: simple lists and short paragraphs paste well from the Aha! editor.
- Write in English.

## Template

```
FEATURE: <AHA-ID> — <Short title>
PROJECT: <Aha! project name>
STATUS: Draft | Ready for review | Ready for dev

1. CONTEXT
Current problem, who is affected, why now.

2. GOAL & BUSINESS VALUE
What changes for the user/business. How we know it worked (measurable when possible).

3. USERS & ROLES
Which profiles use this, and what each can and cannot do.

4. SCOPE
In scope:
- ...
Out of scope:
- ...

5. REQUIREMENTS
<AHA-ID>-R1 — <title>
  As a <role>, I want <action>, so that <benefit>.
  Acceptance criteria:
  - Given <context>, when <action>, then <result>.
  - Given <context>, when <invalid action>, then <error/blocked result>.
<AHA-ID>-R2 — ...

6. BUSINESS RULES
BR1 — <rule: validation, calculation, permission, limit>
BR2 — ...

7. DATA & INTEGRATIONS
Data involved, external systems, expected volumes (if known).

8. UI / UX
Screens affected, mockups, screenshots or reference links.

9. NON-FUNCTIONAL
Performance, security, audit, accessibility, mobile/offline (if applicable).

10. OPEN QUESTIONS
Q1 — <question> — Owner: <who answers> — Status: Open | Answered: <answer>

11. ATTACHMENTS / LINKS
```

## Status meaning
| Status | Meaning | What Claude does |
|---|---|---|
| `Draft` | The analyst is still collecting information | Coaching: readiness report, questions, rewritten card |
| `Ready for review` | The analyst thinks it is complete | Full DoR check; lists the gaps, if any |
| `Ready for dev` | DoR met, agreed with the PO | Spec and slices can start |

## Good acceptance criteria
- Observable and testable: "then the list shows 20 rows and a pager", not "then it is fast".
- One behaviour per criterion; include at least one negative case per requirement.
- Name the role when permissions matter: "Given I am a Viewer…".
- Numbers instead of adjectives: limits, formats, time windows.

## Example (short)
```
FEATURE: CALC-142 — Filter calculators by Salesforce link
PROJECT: Calculator Export
STATUS: Ready for dev

1. CONTEXT
Sales ops export all calculators and filter the Excel by hand to find those linked to a
Salesforce opportunity. It takes ~30 min per export.
...
5. REQUIREMENTS
CALC-142-R1 — Export only linked calculators
  As a Sales Ops user, I want to export only calculators linked to an opportunity,
  so that I don't filter the file by hand.
  Acceptance criteria:
  - Given the "Linked only" option is on, when I export, then the file contains only
    calculators with an opportunity link.
  - Given no calculator is linked, when I export with "Linked only", then I see
    "No linked calculators to export" and no file is generated.
```
