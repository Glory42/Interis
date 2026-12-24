import { useRef } from "react";
import { useUpdateListItemNote } from "@/features/lists/hooks/useListCollaborators";

type PendingNoteSave = { note: string | null; promise: Promise<unknown> };

// Dedupes blur saves and the Save button so one note edit sends one PATCH.
export const useListNoteSaves = (listId: string) => {
  const noteMutation = useUpdateListItemNote(listId);
  const pendingNoteSaves = useRef(new Map<string, PendingNoteSave>());

  const saveNote = (itemId: string, note: string | null) => {
    const pending = pendingNoteSaves.current.get(itemId);
    if (pending?.note === note) return pending.promise;
    const promise = noteMutation.mutateAsync({ itemId, note }).catch((error: unknown) => {
      if (pendingNoteSaves.current.get(itemId)?.promise === promise) {
        pendingNoteSaves.current.delete(itemId);
      }
      throw error;
    });
    pendingNoteSaves.current.set(itemId, { note, promise });
    return promise;
  };

  return { pendingNoteSaves, saveNote };
};
