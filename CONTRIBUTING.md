# Contributing

For rule changes, open a pull request with a fictional positive example, a near miss and the harm the rule addresses. Explain how a recipient could act independently and whether the advice has accessibility or deadline trade-offs. Keep real notices, credentials and customer identifiers out of issues and fixtures.

To add a check, add a new `rule(...)` entry in `src/engine.ts`. For example, a wording-only check for a request to reply with a recovery code can use an exact action-and-secret phrase, low or high weight based on the rationale, a `secrets` group, and a negative example warning recipients never to share it. Prefer extending NL05 if the concept is already covered. New rules render in findings and the playground automatically. Add a test for negation if relevant. Update RULES, the rule-set version, changelog and any affected scoring expectations. Run `npm test`, `npm run typecheck` and `npm run build`.
