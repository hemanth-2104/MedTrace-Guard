# Current verification status

## November 29 final review

The local verification rerun used implementation commit `cb5cff2fd9ec623ba2daeca03fcdbdd6be010b4a`. The [GitHub Actions run](https://github.com/hemanth-2104/MedTrace-Guard/actions/runs/46241955541) also passed against the November 29 repository cleanup commit `6defcb0`.

| Verification | Result |
|---|---|
| Solidity compilation | Both contracts compiled |
| Automated suites | 84 passed (74 non-model and 10 model), zero failures or skips |
| Contract interface | 31 ABI entries matched |
| Frontend production builds | Default and Amoy passed |
| Isolated contract acceptance | 45/45 passed |
| Baseline/Guard benchmark | Passed. Registration used 117,426 / 348,313 gas. A complete handoff used 31,223 / 359,857 gas |

The benchmark and isolated acceptance commands print their per-run evidence directories. See the [project guide](PROJECT_GUIDE.md#verify-and-benchmark) for reproduction steps.

## October public demonstration

The [October 25–26 A–J acceptance checklist](ACCEPTANCE_RESULTS.md) records **75/75 passed**, including the public and phone checks below. The [machine-readable checklist](../evidence/amoy-completion-2026-10-26/checklist-status.json) records each result.

| Verification | Result | Evidence |
|---|---|---|
| Public accepted custody | Manufacturer → Distributor → Pharmacy; four status-1 receipts | [Receipt index](AMOY_LIVE.md) |
| Public temperature hold | 11.5 °C report mined; dispensing rejected without state/history changes | [Report](../evidence/amoy-completion-2026-10-26/temperature-hold.json), [Blocked action](../evidence/amoy-completion-2026-10-26/blocked-dispense.json) |
| Public certificate retrieval | Exact 165-byte file MATCH | [Gateway proof](../evidence/amoy-completion-2026-10-26/gateway.json), [App result](../evidence/amoy-completion-2026-10-26/public-match.ax.txt) |
| Phone QR | User confirmed correct batch, Pharmacy custodian, 100 units and hold | [Human confirmation](../evidence/amoy-completion-2026-10-26/phone-check.json) |
| Published content | All final completion evidence matches the completed working project | [Publication audit](../evidence/publication-2026-10-29/completion-audit.json) |

## October security review

The October 29 hardening revision passed 74 automated tests and earned a Passed Sonar quality gate at commit `404d9d2`. Sonar reported zero security and reliability findings for that revision. See [security review and saved evidence](SONAR_REVIEW.md).

## What these results establish

The October 25–26 records are demonstrations of the complete software checklist, including real MetaMask and Amoy actions. Public wallet signatures and phone interactions are not automatically replayed by CI. The unsafe public dispensing attempt was rejected at estimation/read-only execution; no failed mined public receipt is claimed. J7 is user-confirmed rather than an agent-observed phone screenshot.

Permanent public website hosting, indefinite remote IPFS pin retention, physical medicine authenticity, production security certification, report layout/review, recordings and course submission are not established by these checks. The source and local/Amoy startup instructions are complete for the demonstrated scope.

Earlier partial counts and missing-access observations are retained only in [the historical verification log](archive/VERIFICATION_HISTORY.md) and dated evidence files. They do not describe the current software status.
