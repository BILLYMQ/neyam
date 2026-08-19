import { useState } from "react";
import type { ActionResult } from "@/types";

/**
 * Referme un panneau/formulaire dès qu'une useActionState réussit, sans
 * passer par useEffect (évite react-hooks/set-state-in-effect : on ajuste
 * l'état pendant le rendu, motif officiel React pour "dériver un état à
 * partir d'un changement de prop/valeur", au lieu de le synchroniser après
 * coup dans un effet).
 */
export function useAutoCloseOnSuccess(
  state: ActionResult<unknown> | null,
  setOpen: (open: boolean) => void,
): void {
  const [prevState, setPrevState] = useState(state);
  if (state !== prevState) {
    setPrevState(state);
    if (state?.success) {
      setOpen(false);
    }
  }
}
