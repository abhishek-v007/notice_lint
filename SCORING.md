# Scoring

For a nonempty notice up to 12,000 UTF-16 code units, each enabled matching rule contributes its configured weight once. Missing-signal checks count when their expected pattern is absent. Repeated matches remain in the evidence without adding points. Link, deadline and secrets checks each form a group. Within a group the highest configured weight wins and ties use rule order. Grouping is deliberately conservative and can suppress independent occurrences in the same category. All overlapping findings remain visible.

`score = min(100, sum(contributing weights))`

| Score | Classification |
| --- | --- |
| 0–19 | Low |
| 20–39 | Moderate |
| 40–69 | High |
| 70–100 | Critical |

Thresholds are heuristics. Both sides of a comparison use the same current rule configuration. Trust gaps assess wording independently of individual rule toggles. A Pass indicates that the text supplied a recognized signal. It does not authenticate the notice or verify that the stated route or deadline applies. Blank and oversized inputs are unscored. A customized zero can also result from disabling all checks.
