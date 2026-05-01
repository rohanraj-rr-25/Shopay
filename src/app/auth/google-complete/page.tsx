import { Suspense } from "react";
import { GoogleCompleteInner } from "./GoogleCompleteInner";

// This is an OAuth callback route — it only runs at request time and reads
// search params, so static pre-rendering must be disabled.
export const dynamic = "force-dynamic";

export default function GoogleCompletePage() {
  return (
    <Suspense fallback={null}>
      <GoogleCompleteInner />
    </Suspense>
  );
}
