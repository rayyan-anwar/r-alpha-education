# Universal question bank

The practice workspace is catalogue-driven. It is not limited to a fixed list of sample exams.

## Catalogue coverage

The production Supabase catalogue contains:

- 42 board nodes, including CBSE, CISCE, NIOS, international boards and state-board entries.
- Class 1–12 nodes for each board entry.
- Undergraduate and postgraduate degree programmes.
- 15 competitive-exam families and 47 individual examination nodes.
- 38 subject nodes and 12 stream nodes.

The taxonomy is hierarchical and can be expanded with board-specific subjects, papers, chapters and topics. A catalogue node is a classification entry, not a claim that a complete question bank already exists for it.

## Authoring and publication

Approved teachers, editors and administrators can create draft banks. A bank can have an optional time limit and negative-marking rule. Questions are saved through the server-side authoring RPC; correct answers are stored in the non-exposed `private.question_answer_keys` table.

Teacher submissions enter the independent editorial review queue. A reviewer other than the submitter must approve a bank before the bank and its questions become visible to students. Publication is blocked if a bank has no questions or any question lacks an answer key.

## Student attempts

Published questions are read from the public API without answer keys. Students submit answers to the server-side scoring function, which checks the private answer keys, applies question-level marks and negative marks, saves the attempt and returns feedback after submission.

## Content integrity

- Original questions must be labelled as original or teacher-created.
- Previous-year questions must include source reference and URL and must pass editorial review.
- Do not label generated or unverified questions as official PYQs.
- A seeded catalogue category does not imply that its chapter-wise question content is populated.
- The initial authoring interface currently creates MCQs. Other question formats are represented in the schema but need their dedicated authoring and response controls before they are offered to students.
