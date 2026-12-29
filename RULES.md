# Default rule set 1.0.0

| ID | Check | Default points |
| --- | --- | ---: |
| NL01 | Embedded login link | 24 |
| NL02 | Relative countdown | 16 |
| NL03 | Urgency pressure | 13 |
| NL04 | Threatening consequences | 15 |
| NL05 | Credential request | 28 |
| NL06 | Sensitive information request | 21 |
| NL07 | Independent verification instructions missing | 18 |
| NL08 | Ambiguous deadline | 10 |
| NL09 | Shortened URL | 14 |
| NL10 | Sender identity unclear | 8 |
| NL11 | Requested action unclear | 9 |
| NL12 | Consequences unexplained | 8 |

Inspect patterns, classifications, limitations and positive and negative examples in the playground or `src/engine.ts`. Detection uses phrase patterns and limited clause context. It can miss paraphrases and misread scope or exceptions. NL12 asks for legal review where wording could matter. No check asserts a legal requirement.
