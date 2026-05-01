import { Suspense } from "react";
import { GoogleCompleteInner } from "./GoogleCompleteInner";

export default function GoogleCompletePage() {
  return (
    <Suspense fallback={null}>
      <GoogleCompleteInner />
    </Suspense>
  );
}
