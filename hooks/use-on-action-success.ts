import { useState } from "react";
import type { ActionResult } from "@/types";

/**
 * Exécute `onSuccess(data)` exactement une fois par nouvelle réussite d'une
 * useActionState, sans passer par useEffect (évite
 * react-hooks/set-state-in-effect quand `onSuccess` appelle un setState —
 * ajustement pendant le rendu, motif officiel React, cf. useAutoCloseOnSuccess).
 */
export function useOnActionSuccess<T>(
  state: ActionResult<T> | null,
  onSuccess: (data: T) => void,
): void {
  const [prevState, setPrevState] = useState(state);
  if (state !== prevState) {
    setPrevState(state);
    if (state?.success) {
      onSuccess(state.data);
    }
  }
}
