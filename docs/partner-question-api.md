# Partner question ingestion API

External education websites can send question packs directly to R-Alpha Education. All submissions enter the existing independent editorial review queue; they are not visible to students until an editor/admin approves them.

## Authentication
Create a partner key from the administrator-only Partner Revenue workspace. The raw key is displayed once. Store it in the partner website's server-side secret store, never in browser JavaScript or source control.

Send it as `Authorization: Bearer rap_...`.

## Find the education category ID

Fetch `GET https://r-alpha-education.vercel.app/api/question-banks`. The JSON response includes a `catalogue` array. Use the `id` of the active node matching the required board, class, subject, degree or exam in `catalogNodeId`.

## Endpoint
`POST https://r-alpha-education.vercel.app/api/partners/questions`

Content-Type: application/json

```json
{
  "title": "Class 10 Science - Electricity",
  "catalogNodeId": "YOUR-EDUCATION-CATALOG-UUID",
  "sourceUrl": "https://partner.example/questions/electricity",
  "licenceType": "owned",
  "questions": [
    {
      "prompt": "What is the SI unit of electric current?",
      "options": ["Ampere", "Volt", "Ohm", "Watt"],
      "correct_answer": "Ampere",
      "explanation": "Electric current is measured in amperes.",
      "marks": 1,
      "negative_marks": 0,
      "difficulty": "easy"
    }
  ]
}
```

Accepted licence types: `owned`, `written_permission`, `public_domain`, `official_reuse_policy`. Pack size: 1–200 MCQs, request body up to 900 KB. Maximum 20 packs per provider owner per hour. Each question needs 2–8 options and a correct_answer matching one option exactly.

Success: HTTP 201 with `submissionId` and `status: pending_review`. Invalid credentials return 401, rate limit returns 429, and validation errors return 400.

## Example (server-side JavaScript)
```js
const response = await fetch("https://r-alpha-education.vercel.app/api/partners/questions", {
  method: "POST",
  headers: {
    "Content-Type": "application/json",
    "Authorization": `Bearer ${process.env.R_ALPHA_PARTNER_API_KEY}`
  },
  body: JSON.stringify(questionPack)
});
const result = await response.json();
if (!response.ok) throw new Error(result.error);
console.log(result.submissionId);
```

Never send the API key from a browser. Do not submit questions unless your organization owns them or has documented permission to republish them.
