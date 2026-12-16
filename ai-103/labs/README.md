# AI-103 · Rehearse a production decision locally

Use Python 3.11 or later. The [exercise](rehearsal.py) uses the standard library and synthetic records. It runs in memory without network calls, Azure credentials, media files or resource charges. The script checks application logic around model outputs. Cloud permissions, service behavior and actual model quality need their own tests.

## 1 · Run a baseline

Open a terminal in the course folder containing `labs`. On Windows, substitute `py -3` for `python3` if necessary.

```bash
python3 labs/rehearsal.py --all
python3 labs/rehearsal.py --stage 2
```

Use one switch at a time. Choose stage 1 to 5. Each check prints a synthetic input, an expected result and the program's actual decision. Each case starts with fresh state. The following is an abbreviated successful summary.

```text
Stage 1 score  6/6
Stage 2 score  6/6
Stage 3 score  6/6
Stage 4 score  6/6
Stage 5 score  6/6

Total  30/30
```

The score measures checks passed by the code. It has no conversion to an exam score. Exit code 0 means all requested checks passed, 1 means a decision differed or raised an error, and 2 means invalid arguments.

## 2 · Follow the evidence

Read the input before checking the result. Predict the decision, explain which field determines it, then compare your prediction with the trace.

| Stage | What to look for |
| --- | --- |
| 1 · Planning and operations | Two model calls per ticket at 1,500 tokens each plus 25% headroom. In case 1.2 RPM fits, yet TPM exceeds the limit. A missing scan or untrusted attachment stops automated drafting. |
| 2 · Agents and approvals | A preapproved acknowledgement covers T12, v4 and verified-7 until time 100. In 2.2 two workers claim the same approval. One queues it. The other records duplicate suppression. A replay at the simulated consumer still yields only one effect. |
| 3 · Vision | Every flag indicates a passed check for a particular revision. A changed asset needs a fresh review. Even a clean harm scan cannot authorize an unlicensed badge. |
| 4 · Text and speech | The statement must occur in the redacted evidence. Source train 15 translated as 50 requires correction. A station correction invalidates confirmation of the previous turn. |
| 5 · Extraction | East and West require different sources. The invoice can have confidence 0.99 and still conflict with both the line sum and the purchase order. No check issues a payment. |

The stage 2 lock protects a single process. The hash compares the proposed payload to trusted state. Real workers require durable atomic storage, an authenticated reviewer, current authorization, an auditable approval and a downstream deduplication or reconciliation mechanism. The visual, speech and invoice inputs stand in for already normalized service outputs. Numeric cutoffs are teaching assumptions.

## 3 · Break one control at a time

Duplicate `labs/rehearsal.py` as `labs/practice.py`. Make one change in the copy, leaving the test cases intact. Predict the failure, run the corresponding stage and restore the original line before the next experiment. For example, use `python3 labs/practice.py --stage 2` for the second exercise.

| Stage | Change in the named function | Expected failure |
| --- | --- | --- |
| 1 | In `release`, replace `rpm > rpm_limit or tpm > tpm_limit` with `rpm > rpm_limit`. | 1.2 drafts despite an exhausted token allowance. |
| 2 | In `dispatch`, replace `if grant_id in outbox:` with `if False:`. | 2.2 queues twice. The dictionary still has one key, but the event trace exposes the missing duplicate check. |
| 3 | In `visual`, replace `if not revision or revision != approved_revision:` with `if not revision:`. | 3.2 trusts approval of an older frame. |
| 4 | In `speech`, replace `if not service or service != translated:` with `if not service:`. | 4.5 incorrectly accepts the changed train number. |
| 5 | In `invoice`, replace `if not page:` with `if False:`. | 5.5 accepts a matched amount with no evidence location. |

Each change should give 5/6 in its stage and exit code 1. For each failure, record the affected user, first incorrect decision, safe fallback and one additional boundary test. Finish with the unmodified file and confirm 30/30. Delete the practice copy when finished.
