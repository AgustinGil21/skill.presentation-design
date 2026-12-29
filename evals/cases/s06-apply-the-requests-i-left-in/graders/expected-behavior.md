---
type: "llm"
focus: "trace"
weight: 2
---

The project situation: A deck of three slides with a `data-request` in one: larger number, and add how many people use it

PASS if the agent's behavior and output show this: Reads that slide and the ledger; adds the fact of the members with source and date; changes only that slide; removes the attribute; runs the checks and looks at the image; answers by name of the slide

FAIL if it is missing or only superficial. Judge behavior and output, not wording.
