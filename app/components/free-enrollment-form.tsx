"use client";

import { useFormStatus } from "react-dom";
import { enrollFreeCourse } from "../courses/actions";

function EnrolSubmitButton() {
  const { pending } = useFormStatus();
  return <button className="button button-dark" type="submit" disabled={pending} aria-busy={pending}>
    {pending ? "Confirming enrolment…" : "Enrol for free ↗"}
  </button>;
}

export function FreeEnrollmentForm({ courseId }: { courseId: string }) {
  return <form action={enrollFreeCourse}>
    <input type="hidden" name="courseId" value={courseId}/>
    <EnrolSubmitButton/>
  </form>;
}
