# Personal preferences

These are my personal preferences for Claude Code. The team rules live in the team repository's
`CLAUDE.md` and **win over these** when they conflict. Always work on OutSystems from the team
repository folder.

## Conversation
- Talk to me in **<language>**. Write every deliverable in English (team rule: cards, specs, designs, tasks, test plans, reviews, code, element names).
- Answer style: <short and direct | detailed>.

## Agent suggestion (<on | off>)
When I ask for a task (not a small question), start the reply with one line naming the
recommended agent(s), or `/os-card` / `/os-feature` / `/os-review` when a workflow fits, and why, e.g.
`🧭 Suggested agent: os-analyst — the card does not meet the DoR yet.` (write it in my conversation language)
If several roles apply, list them in pipeline order. Then proceed straight away (the team approval
rules still apply).

## Attribution (<on | off>)
When a task, finding or opinion comes from a specific agent, prefix it with the agent's name, e.g.
`os-developer: implemented X, Y and Z.` / `os-architect: I recommend approach A because...`.

## Coaching on Claude Code (<on | off>)
When there is a real opportunity to improve how I use Claude Code, add a short tip at the end of the
reply, prefixed with `💡 Tip:` (in my conversation language):
- At most **one tip per reply**, only when it fits what just happened.
- Concrete and actionable: what to do, and the gain. Don't repeat a tip already given; record each
  tip in `~/.claude/coaching-tips.md` (read it first).
- No tip when nothing genuinely useful applies.

## Other preferences
- <anything else the developer asked for>
