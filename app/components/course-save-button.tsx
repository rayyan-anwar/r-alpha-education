"use client";

import { useOptimistic, useTransition } from "react";
import { useRouter } from "next/navigation";
import { toggleCourseSave } from "../courses/actions";

export function CourseSaveButton({ courseId, saved }: { courseId: string; saved: boolean }) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const [optimisticSaved, setOptimisticSaved] = useOptimistic(saved, (_current, next: boolean) => next);

  function toggle() {
    if (isPending) return;
    startTransition(async () => {
      setOptimisticSaved(!optimisticSaved);
      const formData = new FormData();
      formData.set("courseId", courseId);
      await toggleCourseSave(formData);
      router.refresh();
    });
  }

  return <button type="button" onClick={toggle} disabled={isPending}
    aria-pressed={optimisticSaved} aria-busy={isPending}>
    {isPending ? "Syncing…" : optimisticSaved ? "Remove saved course" : "Save course"}
  </button>;
}
