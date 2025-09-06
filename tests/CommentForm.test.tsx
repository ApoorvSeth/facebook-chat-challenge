import { describe, it, expect, vi } from "vitest";
import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import CommentForm from "@/components/Chat/CommentForm";

vi.mock("@/services/commentService", () => ({
  createComment: vi.fn().mockResolvedValue({ ok: true }),
  patchComment: vi.fn().mockResolvedValue({ ok: true }),
}));
vi.mock("@/services/fileService", () => ({
  uploadFiles: vi.fn().mockResolvedValue({ attachments: [] }),
}));
vi.mock("@/hooks/useComments", () => {
  const upsert = vi.fn();
  const patch = vi.fn();
  const hook = (selector: any) => selector({ upsert, patch, comments: {} });
  (hook as any).getState = () => ({ comments: {} });
  return { useComments: hook };
});
vi.mock("@/hooks/useUsers", () => {
  const usersObj = {
    user_001: { id: "user_001", username: "me", displayName: "Me" },
    user_002: { id: "user_002", username: "jane", displayName: "Jane Doe" },
  };
  const api = {
    users: usersObj,
    getById: (id: string) => (usersObj as any)[id],
    list: () => Object.values(usersObj), // <-- add this
  };
  const hook = (selector: any) => selector(api);
  (hook as any).getState = () => api;
  return { useUsers: hook };
});
vi.mock("@/utils/currentUser", () => ({ CURRENT_USER_ID: "user_001" }));

describe("CommentForm", () => {
  it("disables Post when empty and enables when text present", async () => {
    const { container } = render(<CommentForm />);

    const post = screen.getByRole("button", { name: /post/i });
    expect(post).toBeDisabled();

    const ta = container.querySelector(
      'textarea[aria-label="New comment input"],textarea[aria-label="Reply input"],textarea'
    ) as HTMLTextAreaElement;
    expect(ta).toBeTruthy();

    await userEvent.type(ta, "hello");
    expect(post).toBeEnabled();
  });

  it("submits on Cmd/Ctrl+Enter", async () => {
    const onSubmitted = vi.fn();
    const { container } = render(<CommentForm onSubmitted={onSubmitted} />);

    const ta = container.querySelector(
      'textarea[aria-label="New comment input"],textarea[aria-label="Reply input"],textarea'
    ) as HTMLTextAreaElement;
    expect(ta).toBeTruthy();

    ta.focus();
    await userEvent.type(ta, "hi there");

    await userEvent.keyboard("{Meta>}{Enter}{/Meta}");

    await waitFor(() => expect(onSubmitted).toHaveBeenCalled());
  });
});
