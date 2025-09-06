import type { Comment, CommentsState } from "@/types/comment.types";
import { fetchJSON, postJSON, patchJSON, del } from "./storageService";
import { commentSchema } from "@/types/schemas";

export const getComments = () => fetchJSON<CommentsState>("/api/comments");

export const deleteComment = (id: string) => del("/api/comments/" + id);

export const createComment = async (c: any) => {
  const parsed = commentSchema.parse(c);
  const res = await fetch("http://localhost:4000/api/comments", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ comment: parsed }),
  });
  if (!res.ok) throw new Error(`HTTP ${res.status}`);
  return res.json();
};

export const patchComment = async (id: string, data: Partial<any>) => {
  const patch = commentSchema.partial().parse(data);
  const res = await fetch(`http://localhost:4000/api/comments/${id}`, {
    method: "PATCH",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ patch }),
  });
  if (!res.ok) throw new Error(`HTTP ${res.status}`);
  return res.json();
};
