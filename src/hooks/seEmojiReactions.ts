import { useComments } from "@/hooks/useComments";
import { patchComment } from "@/services/commentService";
import type { Comment } from "@/types/comment.types";
import { toast } from "react-hot-toast";

export function useEmojiReactions() {
  const patchLocal = useComments((s) => s.patch);

  const toggleReaction = async (
    commentId: string,
    emoji: string,
    userId: string
  ) => {
    const state = useComments.getState();
    const comment = state.comments[commentId];
    if (!comment) return;

    const current = comment.reactions?.[emoji] ?? [];
    const set = new Set(current);
    if (set.has(userId)) set.delete(userId);
    else set.add(userId);

    const next = { ...(comment.reactions || {}), [emoji]: Array.from(set) };
    patchLocal(commentId, { reactions: next });
    try {
      await patchComment(commentId, { reactions: next });
    } catch (e) {
      console.error(e);
      toast.error("Something went wrong. Please try again.");
    }
  };

  const hasReacted = (c: Comment, emoji: string, userId: string) =>
    Boolean(c.reactions?.[emoji]?.includes(userId));

  return { toggleReaction, hasReacted };
}
