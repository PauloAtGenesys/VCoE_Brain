FEATURE: XXX-005 — Value Analysis API: API key and creator
PROJECT: AI Platform Integration
PRODUCT OWNER: Desiree Koh
STATUS: Ready for review

1. CONTEXT
The API must know who is calling, so that only authorised callers use it and the creator of each analysis is recorded.
The PO decided on 2026-12-22 that this app will not be registered in Okta and that the API is protected by an API key, as ConnectedInsights is. Callers are agents; the person using the skill is already signed in with Okta before the skill runs, and the MCP layer sees that person's token.
Until this card is done, the API runs in Dev only, behind an interim API key. Spec: docs/value-analysis-api-spec-v0.2.md (needs a v0.3 for this change).

2. GOAL & BUSINESS VALUE
Only callers with a valid API key use the API in Production, and each analysis created through MCP shows who created it.
Success measure: a call without a valid key is refused. The creator shows on every analysis created through MCP after this card.

3. USERS & ROLES
The MCP server (holding the API key) and any other consumer given a key. Sellers reach the API only through the skill and MCP, signed in with Okta.

4. SCOPE
In scope:
- API key for the Value Analysis API, as ConnectedInsights does it, in Dev and Production.
- The MCP layer forwards the identity of the signed-in person to the API, and the API stores it as creator.
Out of scope:
- Rate limits, quotas and sweep detection (none for now).
- Audit log (parked, not wanted now).
- Customer-facing access or public share links.

5. REQUIREMENTS
XXX-005-R1 — API key on every call
  As the Product Owner, I want every API call to need a valid API key, so that only authorised consumers use it.
  Acceptance criteria:
  - Given a valid API key, when I call the API, then the call works (BR1).
  - Given no key, or an invalid or revoked one, when I call the API, then I get 401 and no data.
  - Given the link Key of the UI, when it is sent as a credential, then it is refused (BR2).
  - Given the interim Dev key, when it is sent to Production, then it is refused (BR4).

XXX-005-R2 — Record the creator
  As a seller, I want each analysis to show who created it, so that we know whom to ask about it.
  Acceptance criteria:
  - Given a person signed in with Okta asks the skill to create an analysis, when it is saved, then the creator is that person's identity from the MCP token (<claim, Q1>), not the shared API key (BR3).
  - Given an analysis created before this card, or through a direct REST call without identity, when I read it, then the creator is empty and that is not an error.
  - Given a call to the MCP server with an invalid or expired token, when I create an analysis, then I get 401 and nothing is created.
  - Given a caller sends an identity without a valid API key, when I create an analysis, then the identity is ignored and I get 401 (BR5).

6. BUSINESS RULES
BR1 — The API key is the only way to call the API in Production.
BR2 — The link Key of the UI is never a credential for the API.
BR3 — The creator is the person who asked through the skill, never the shared key.
BR4 — The interim Dev key never works in Production. Nothing goes to Production before this card is done.
BR5 — The identity is trusted only when it arrives with a valid API key from the MCP layer.

7. DATA & INTEGRATIONS
CVP_ExternalInterface, the MCP layer. The existing MCPServer app validates the bearer token (JWT) and reads the person's id (claim sub) and scope, but calls tools with one stored key and does not forward the id (KB, Dev, 2026-12-07). The identity provider and the claims in the token are unverified.

8. UI / UX
N/A — no screens.

9. NON-FUNCTIONAL
Security: API key validated on every call. API keys are not stored in clear text. Privacy / Legal approval is not required (PO, 2026-12-22).

10. OPEN QUESTIONS
Q1 — Which identity provider issues the MCP token, and which claim holds the person's identity (sub is usually an opaque id; e-mail or name only if in the token)? — Owner: developers (Paulo) — Open (BLOCKING for R2)
Q2 — Which part of the MCP layer changes: MCPServer (forwards the identity to every tool) or only this app's tools? — Owner: developers (Paulo) — Open
Answered 2026-12-22: authentication: API key, as ConnectedInsights. Creator: wanted. The app is not registered in Okta. Audit log, Privacy / Legal: not considered now.

11. ATTACHMENTS / LINKS
- Spec v0.2, section 4 (needs v0.3); tasks 5.1 to 5.3 (to update).
