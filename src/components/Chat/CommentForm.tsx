import { useMemo, useRef, useState } from "react";
import FileUpload from "./FileUpload";
import { useFileUpload } from "@/hooks/useFileUpload";
import { uploadFiles } from "@/services/fileService";
import { useAttachments } from "@/hooks/useAttachments";
import styled from "styled-components";
import { MentionsInput, Mention } from "react-mentions";
import type { OnChangeHandlerFunc, OnAddHandlerFunc } from "react-mentions";
import { useUsers } from "@/hooks/useUsers";
import { useComments } from "@/hooks/useComments";
import { createComment } from "@/services/commentService";
import type { Comment as C } from "@/types/comment.types";
import Btn from "@/components/UI/Button";
import toast from "react-hot-toast";
import { pushNotifications } from "@/services/notificationService";
import { useNotifications } from "@/hooks/useNotifications";
import { CURRENT_USER_ID } from "@/utils/currentUser";
import { genId } from "@/utils/textUtils";

interface CommentFormProps {
  parentId?: string;
  placeholder?: string;
  onSubmitted?: () => void;
}

const Card = styled.div`
  border: 1px solid var(--border);
  border-radius: 12px;
  padding: 10px;
  background: #fff;
`;
const Row = styled.div`
  display: flex;
  align-items: center;
  gap: 8px;
`;
const Counter = styled.div<{ $over?: boolean }>`
  margin-left: auto;
  font-size: 12px;
  color: ${({ $over }) => ($over ? "#dc2626" : "var(--muted)")};
`;

const mentionsStyle = {
  control: { fontSize: 14, minHeight: 48, background: "#fff" },
  highlighter: { padding: 9, border: "0", overflow: "hidden" },
  input: { padding: 9, border: "0", outline: "none" },
  suggestions: {
    list: {
      backgroundColor: "white",
      border: "1px solid #e2e8f0",
      borderRadius: 8,
    },
    item: {
      padding: "6px 8px",
      borderBottom: "1px solid #e2e8f0",
      cursor: "pointer",
    },
  },
} as const;

const MAX = 300;
// const CURRENT_USER_ID = "user_001"; // will make this dynamic later

export default function CommentForm({
  parentId,
  placeholder = "Write a comment...",
  onSubmitted,
}: CommentFormProps) {
  const users = useUsers((s) => s.list());
  const upsert = useComments((s) => s.upsert);
  const patchLocal = useComments((s) => s.patch);
  const [value, setValue] = useState("");
  const [plain, setPlain] = useState(""); // plain text for counter + submit
  const [mentions, setMentions] = useState<string[]>([]);
  const [loading, setLoading] = useState(false);
  const addNotifs = useNotifications((s) => s.addMany);
  const {
    files,
    errors,
    addFiles,
    removeAt,
    reset,
    accept,
    maxFiles,
    maxSize,
  } = useFileUpload();
  const addAttachmentsToStore = useAttachments((s) => s.upsertMany);

  const over = value.length > MAX;
  const canPost = value.trim().length > 0 && !over && !loading;
  const inputRef = useRef<HTMLTextAreaElement | null>(null);

  const suggestions = useMemo(
    () =>
      users.map((u) => ({ id: u.id, display: u.displayName || u.username })),
    [users]
  );

  const onChange: OnChangeHandlerFunc = (_evt, newValue, newPlain) => {
    setValue(newValue);
    setPlain(newPlain);
  };

  const onAddMention: OnAddHandlerFunc = (id) => {
    setMentions((prev) => Array.from(new Set([...prev, String(id)])));
  };

  const submit = async () => {
    if (!canPost) return;
    setLoading(true);
    try {
      const now = new Date().toISOString();
      const id = genId("comment");

      let attachmentIds: string[] = [];
      if (files.length) {
        const { attachments } = await uploadFiles(files, CURRENT_USER_ID);
        if (attachments?.length) {
          addAttachmentsToStore(attachments);
          attachmentIds = attachments.map((a: any) => a.id);
        }
      }

      const comment: C = {
        id,
        parentId: parentId ?? null,
        authorId: CURRENT_USER_ID,
        content: plain.trim(),
        timestamp: now,
        attachments: attachmentIds,
        reactions: {},
        mentions,
        isEdited: false,
        editedAt: null,
        replies: [],
      };

      if (mentions.length) {
        const now = new Date().toISOString();
        const items = mentions
          .filter((uid) => uid !== CURRENT_USER_ID)
          .map((uid) => ({
            id: genId("notif"),
            userId: uid,
            actorId: CURRENT_USER_ID,
            commentId: id,
            createdAt: now,
            read: false,
          }));

        if (items.length) {
          addNotifs(items); // optimistic
          pushNotifications(items).catch(() => {}); // persist (ignore fail for now)
          toast.success(
            `Mentioned ${items.length} user${items.length > 1 ? "s" : ""}`
          );
        }
      }

      upsert(comment);

      if (parentId) {
        const parent = useComments.getState().comments[parentId];
        if (parent) {
          patchLocal(parentId, { replies: [...(parent.replies || []), id] });
        }
      }

      await createComment(comment);
      if (parentId) {
        const parent = useComments.getState().comments[parentId!];
        await import("@/services/commentService").then(({ patchComment }) =>
          patchComment(parentId!, { replies: parent.replies })
        );
      }

      setValue("");
      setPlain("");
      setMentions([]);
      onSubmitted?.();
      inputRef.current?.focus();
    } catch (e) {
      console.error(e);
      toast.error("Something went wrong. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <Card>
      <MentionsInput
        aria-label={parentId ? "Reply input" : "New comment input"}
        onKeyDown={(e) => {
          if ((e.ctrlKey || e.metaKey) && e.key === "Enter") {
            e.preventDefault();
            submit();
          }
        }}
        value={value}
        onChange={onChange}
        style={mentionsStyle}
        placeholder={placeholder}
        allowSuggestionsAboveCursor
        inputRef={(el: HTMLTextAreaElement | null) => {
          inputRef.current = el;
        }}
      >
        <Mention
          trigger="@"
          data={suggestions}
          onAdd={onAddMention}
          appendSpaceOnAdd
          markup="@[__display__](__id__)"
          displayTransform={(id: string | number, display?: string) =>
            `@${display ?? ""}`
          }
        />
      </MentionsInput>
      <div style={{ marginTop: 8 }}>
        <FileUpload
          files={files}
          errors={errors}
          addFiles={addFiles}
          removeAt={removeAt}
          accept={accept}
          maxFiles={maxFiles}
          maxSize={maxSize}
        />
      </div>

      <Row style={{ marginTop: 8 }}>
        <Counter $over={over}>
          {plain.length}/{MAX}
        </Counter>
        <Btn
          onClick={submit}
          disabled={!canPost}
          aria-disabled={!canPost}
          $variant="primary"
        >
          Post
        </Btn>
      </Row>
    </Card>
  );
}
