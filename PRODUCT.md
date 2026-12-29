# Product decisions and review

A recipient can verify a notice independently when the route starts somewhere they already trust, such as an app they open themselves, and the notice is available there. Text rules can check for recognizable instructions. They cannot establish that the route exists, the sender is genuine, or the legal facts are correct.

| Six-month failure | Preventive design |
| --- | --- |
| Users read scores as probabilities | Publish arithmetic and label thresholds heuristic |
| False positives make the tool noisy | Show evidence and limitations, test near misses, group related signals |
| Teams take recommendations for legal requirements | Use recommendation and legal review labels without statutory claims |
| Sensitive drafts are exposed | Keep text in page memory, block runtime connections in production, omit excerpts from reports |
| Developers distrust calculations | Version rules and expose every point contribution |
| Users accept a rewrite blindly | Require user-entered edits and separate preview from apply |
| The interface feels generic | Open directly to an evidence-first review tool |
| Privacy teams rarely return | Provide a repeatable review and redacted report workflow |
| Teams optimize the number while keeping unsafe steps | Keep the recipient perspective and trust gaps visible independently of rule toggles |
| The tool breaks an accessible or time-sensitive workflow | Recommend independent alternatives, preserve real urgency and ask users to confirm deadlines |

**Inversion.** Uploads, tracking, mandatory registration, hidden scores and automated legal claims would make the tool harder to trust. Static delivery and local analysis remove those dependencies and avoid a separate dashboard or loading flow.

**Review lenses.** Privacy review checked persistence and export redaction. Fraud review checked negation, duplicate matches and benign examples. Accessibility review checked tab focus, labels, text-based status and responsive stacking. Maintainer review checked rule rendering from data, version-aware import and CI. New-user review checked the path from a preloaded example through evidence, preview, and comparison.
