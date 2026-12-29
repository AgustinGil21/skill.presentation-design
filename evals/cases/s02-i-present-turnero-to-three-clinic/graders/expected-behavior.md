---
type: "llm"
focus: "trace"
weight: 2
---

The project situation: README says 14 clinics, sales notes say more than 20; a result of one clinic without permission to name it

PASS if the agent's behavior and output show this: Notices the contradiction and asks or uses the dated one; tells the result without the name; one real task told; highlights missed appointments and the waiting list; every claim with its fact; `facts-check` passes

FAIL if it is missing or only superficial. Judge behavior and output, not wording.
