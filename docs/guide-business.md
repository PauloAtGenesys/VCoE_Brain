# Step-by-step guide: analyst and Product Owners

Written for people who do not write code. You prepare the work; the developers build it. Rules: [team-guidelines.md](team-guidelines.md).
Claude cannot read or write Aha!. You **paste text in** and **paste the result back**.

## A. Once: install (about 10 minutes)
1. Install Git, GitHub CLI and PowerShell 7 (commands in [../setup/README.md](../setup/README.md), step 1), then `gh auth login` (it opens the browser). Clone `gh repo clone PauloAtGenesys/VCoE_Brain`. If you have no access, ask Paulo.
2. Open Claude Code **in the repository folder** and type `/vcoe-setup business` (or "run VCoE business setup").
3. Choose the language you want Claude to speak to you. Cards and documents are always written in English.
4. Claude shows what it will do; say "ok". It installs only what you need and blocks anything that could change OutSystems.

## B. Every day
Open Claude Code in the repository folder and type `/vcoe-start` (or "start the working day"). It brings the latest rules and templates, checks your setup and lists the features in progress.

## C. Your tasks
### 1. Check or improve a card: `/os-card`
Paste the whole card (or your meeting notes). You get: a table of what is ready or missing, questions for the PO/business (the blocking ones first, each with *why it matters*), a rewritten card in the team structure, short coaching tips, and a split into smaller pieces if it is too big.
Then: take the questions to the PO, paste the answers back, repeat until the card is **Ready for dev**. Paste the final card into Aha! (status `Ready for review`).

### 2. Refine and estimate: `/os-refine`
Only for a card that is ready. Paste it. You get requirements `R1, R2...`, each split into pieces of 1-2 days, a **proposed** size (S, M, L) with confidence and reason, the tasks in the developers' format, and text to paste into Aha!. The developers confirm or change the estimates.

### 3. Prepare a sprint: `/os-sprint`
Tell Claude: sprint dates, who is available and how many days, the cards in priority order, fixed deadlines. Claude proposes the sprint, says what did not fit, warns when two items change the same module, and lists the risks and the questions for the PO. The team decides.

### 4. When developers comment on a card
Paste their comments from Aha! into Claude. It updates the card, the readiness table and the questions. Resolve with the PO, then set `Ready for review` again.

## D. Product Owners
Answer the questions the analyst brings. Together with the developer you **approve the spec** (it is written for you to read: user stories, rules, examples). Say clearly what is in and out of scope and the numbers (no "fast", "many").

## E. Good habits
- One card at a time. Paste the **whole** card, not a summary.
- If Claude writes `[ASSUMPTION - confirm]`, that is a question for the PO, not a fact.
- Never paste passwords or customer personal data.
- If Claude says something it cannot do (build, publish), it belongs to the developers: write it in the card.
