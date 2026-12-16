#!/usr/bin/env python3
"""AI-103 offline practice. Python 3.11+. Only synthetic records and local memory."""
from __future__ import annotations

import argparse
from concurrent.futures import ThreadPoolExecutor
from dataclasses import dataclass
from decimal import Decimal
from hashlib import sha256
import json
from math import ceil
import re
from threading import Lock
from typing import Callable


@dataclass(frozen=True)
class Check:
    name: str
    decide: Callable
    data: dict
    expected: object


def display(value):
    return json.dumps(value, ensure_ascii=False, sort_keys=True)


# M01–04. These numbers describe one deployment and a training workload.
def release(tickets, rpm_limit, tpm_limit, current, authorized, screened, attack):
    rpm = ceil(tickets * 2 * 1.25)
    tpm = ceil(tickets * 2 * 1500 * 1.25)
    if authorized is not True:
        return "deny read"
    if screened is not True or attack is not False:
        return "restricted review"
    if current is not True:
        return "repair index"
    if rpm > rpm_limit or tpm > tpm_limit:
        return "defer"
    return f"draft only ({rpm} RPM, {tpm} TPM)"


def stage1():
    ok = dict(tickets=30, rpm_limit=75, tpm_limit=112500, current=True,
              authorized=True, screened=True, attack=False)
    yield Check("At both capacity limits", release, ok, "draft only (75 RPM, 112500 TPM)")
    yield Check("TPM exhausted", release, dict(ok, tpm_limit=105000), "defer")
    yield Check("Index is stale", release, dict(ok, current=False), "repair index")
    yield Check("Read forbidden", release, dict(ok, authorized=False), "deny read")
    yield Check("Missing safety verdict", release, dict(ok, screened=None), "restricted review")
    yield Check("Attachment flagged", release, dict(ok, attack=True), "restricted review")


# M04, M06–07. The synthetic approval comes from trusted server state.
# A digest by itself is not a signature. No message is ever sent.
def digest(action):
    return sha256(display(action).encode("utf-8")).hexdigest()


def dispatch(version, recipient, now, authorized, steps, attempts):
    approved = dict(tenant="lumen", case="T12", action="send_ack",
                    version="v4", recipient="verified-7")
    grant_id, expires, approved_hash = "grant-12", 100, digest(approved)
    proposed = dict(approved, version=version, recipient=recipient)
    outbox = {}
    delivered = set()
    guard = Lock()

    def claim(_):
        with guard:
            if authorized is not True or now >= expires:
                return "denied"
            if steps > 5:
                return "budget exceeded"
            if digest(proposed) != approved_hash:
                return "fresh review"
            if grant_id in outbox:
                return "duplicate suppressed"
            outbox[grant_id] = proposed
            return "queued"

    with ThreadPoolExecutor(max_workers=2) as pool:
        events = sorted(pool.map(claim, range(attempts)))
    # Simulate an outbox consumer receiving each message twice.
    effects = 0
    for key in list(outbox) * 2:
        if key not in delivered:
            delivered.add(key)
            effects += 1
    return {"events": events, "rows": len(outbox), "effects": effects}


def stage2():
    ok = dict(version="v4", recipient="verified-7", now=95, authorized=True, steps=4, attempts=1)

    def denied(reason):
        return {"events": [reason], "rows": 0, "effects": 0}

    yield Check("Approved draft", dispatch, ok, {"events": ["queued"], "rows": 1, "effects": 1})
    yield Check("Concurrent replay", dispatch, dict(ok, attempts=2),
                {"events": ["duplicate suppressed", "queued"], "rows": 1, "effects": 1})
    yield Check("Edited draft", dispatch, dict(ok, version="v5"), denied("fresh review"))
    yield Check("Wrong recipient", dispatch, dict(ok, recipient="other"), denied("fresh review"))
    yield Check("Expired grant", dispatch, dict(ok, now=100), denied("denied"))
    yield Check("Runaway tool", dispatch, dict(ok, steps=6), denied("budget exceeded"))


# M08–10. Each check value means the corresponding control passed.
def visual(revision, approved_revision, checks):
    required = {"harm", "injection", "rights", "symbols", "watermark"}
    if not revision or revision != approved_revision:
        return "rescan revision"
    if set(checks) != required:
        return "missing control"
    for name in sorted(required):
        if checks[name] is not True:
            return f"hold: {name}"
    return "eligible for publication"


def stage3():
    good = dict(harm=True, injection=True, rights=True, symbols=True, watermark=True)
    ok = dict(revision="asset-v2", approved_revision="asset-v2", checks=good)
    yield Check("Approved asset", visual, ok, "eligible for publication")
    yield Check("Changed frame", visual, dict(ok, revision="asset-v3"), "rescan revision")
    partial = {k: v for k, v in good.items() if k != "harm"}
    yield Check("No harm scan", visual, dict(ok, checks=partial), "missing control")
    for name, label in [("injection", "Instruction in image"), ("rights", "Unlicensed badge"),
                        ("watermark", "Crop removed watermark")]:
        yield Check(label, visual, dict(ok, checks={**good, name: False}), "hold: " + name)


# M11–12. Fake model outputs and speech events are supplied as inputs.
def billing(redacted, meter, quote):
    meters = set(re.findall(r"\bM-[0-9]{4}\b", redacted))
    if meters != {meter} or not quote.strip() or quote not in redacted:
        return "verify evidence"
    return "analyst draft"


def speech(final, service, translated, station_revision, confirmed_revision):
    if final is not True:
        return "wait"
    if not service or service != translated:
        return "check number"
    if not station_revision or station_revision != confirmed_revision:
        return "reconfirm station"
    return "confirmed draft"


def stage4():
    mail = dict(redacted="M-1024 was charged twice.", meter="M-1024", quote="charged twice")
    yield Check("Grounded complaint", billing, mail, "analyst draft")
    yield Check("Invented promise", billing, dict(mail, quote="refund approved"), "verify evidence")
    call = dict(final=True, service="15", translated="15", station_revision=2, confirmed_revision=2)
    yield Check("Final turn", speech, call, "confirmed draft")
    yield Check("Partial turn", speech, dict(call, final=False), "wait")
    yield Check("Translation drift", speech, dict(call, translated="50"), "check number")
    yield Check("Station corrected", speech, dict(call, confirmed_revision=1), "reconfirm station")


# M13–14. Only the authorized evidence is eligible. Monetary inputs are decimal strings.
def evidence(depot, citation):
    sources = {"east": ("RT-7/rev3/p2", 48), "west": ("clip7/00m16s", 72)}
    if depot not in sources or sources[depot][0] != citation:
        return "withhold"
    return f"{sources[depot][1]} hours [{citation}]"


def invoice(lines, total, currency, page, confidence):
    if not page:
        return "locate source"
    if currency != "USD" or confidence < 0.9:
        return "manual review"
    if sum(map(Decimal, lines)) != Decimal(total) or Decimal(total) != Decimal("450.00"):
        return "reconcile discrepancy"
    return "matched for review"


def stage5():
    yield Check("East document", evidence, dict(depot="east", citation="RT-7/rev3/p2"),
                "48 hours [RT-7/rev3/p2]")
    yield Check("West video", evidence, dict(depot="west", citation="clip7/00m16s"),
                "72 hours [clip7/00m16s]")
    yield Check("Wrong depot", evidence, dict(depot="east", citation="clip7/00m16s"), "withhold")
    bill = dict(lines=["420.00", "30.00"], total="450.00", currency="USD", page=1, confidence=0.99)
    yield Check("Valid total", invoice, bill, "matched for review")
    yield Check("Missing source", invoice, dict(bill, page=None), "locate source")
    yield Check("Confident error", invoice, dict(bill, total="540.00"), "reconcile discrepancy")


STAGES = {
    1: ("Plan, secure and operate", stage1),
    2: ("Bounded agent actions", stage2),
    3: ("Visual policy", stage3),
    4: ("Language and speech", stage4),
    5: ("Retrieval and extraction", stage5),
}


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    mode = parser.add_mutually_exclusive_group(required=True)
    mode.add_argument("--all", action="store_true", help="run all five stages")
    mode.add_argument("--stage", type=int, choices=STAGES, help="run one stage")
    args = parser.parse_args()
    passed = total = 0
    for number in (STAGES if args.all else [args.stage]):
        title, cases = STAGES[number]
        tests = list(cases())
        successes = 0
        print(f"\nStage {number} | {title}")
        for index, case in enumerate(tests, 1):
            print(f"  {number}.{index}  {case.name}\n       Input     {display(case.data)}")
            try:
                decision = case.decide(**case.data)
                matches = decision == case.expected
            except Exception as exc:
                decision = f"{type(exc).__name__}: {exc}"
                matches = False
            print(f"       Expected  {display(case.expected)}")
            print(f"       Decision  {display(decision)}  [{'PASS' if matches else 'FAIL'}]")
            successes += int(matches)
        print(f"Stage {number} score  {successes}/{len(tests)}")
        passed += successes
        total += len(tests)
    print(f"\nTotal  {passed}/{total}")
    return 0 if passed == total and total else 1


if __name__ == "__main__":
    raise SystemExit(main())
