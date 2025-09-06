import { useMemo, useState } from "react";
import styled from "styled-components";
import type { Comment as CommentT } from "@/types/comment.types";
import { useUsers } from "@/hooks/useUsers";
import Avatar from "@/components/UI/Avatar";
import { timeAgo } from "@/utils/dateUtils";
import CommentForm from "./CommentForm";
import ReplyThread from "./ReplyThread";
import { useAttachments } from "@/hooks/useAttachments";
import { formatBytes } from "@/utils/fileUtils";
import EmojiPicker from "./EmojiPicker";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import { useEmojiReactions } from "@/hooks/useEmojiReactions";

const Row = styled.div`
  display: flex;
  gap: 10px;
  padding: 10px 0;
`;
const Bubble = styled.div`
  background: #f8fafc;
  border: 1px solid var(--border);
  border-radius: 12px;
  padding: 10px 12px;
`;
const Name = styled.div`
  font-weight: 600;
  font-size: 14px;
`;
const Meta = styled.div`
  color: var(--muted);
  font-size: 12px;
  margin-left: 6px;
`;
const Content = styled.div`
  white-space: pre-wrap;
  font-size: 14px;
  margin-top: 4px;
`;
const Actions = styled.div`
  display: flex;
  gap: 12px;
  margin-top: 6px;
  font-size: 13px;
  color: var(--muted);
  flex-wrap: wrap;
  align-items: center;
`;
const Action = styled.button`
  background: transparent;
  border: 0;
  color: var(--muted);
  cursor: pointer;
  padding: 0;
  &:hover {
    color: #0f172a;
    text-decoration: underline;
  }
`;

const Files = styled.div`
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(140px, 1fr));
  gap: 8px;
  margin-top: 8px;
`;
const Img = styled.img`
  width: 100%;
  height: 100px;
  object-fit: cover;
  border-radius: 8px;
  border: 1px solid var(--border);
  background: #f1f5f9;
`;
const FileCard = styled.a`
  display: block;
  border: 1px solid var(--border);
  border-radius: 10px;
  padding: 8px;
  background: #fff;
  text-decoration: none;
  color: inherit;
`;
const Small = styled.div`
  color: var(--muted);
  font-size: 12px;
`;

const Reactions = styled.div`
  display: flex;
  gap: 6px;
  flex-wrap: wrap;
  margin-top: 8px;
`;
const Pill = styled.button<{ $active?: boolean }>`
  border: 1px solid
    ${({ $active }) => ($active ? "var(--accent)" : "var(--border)")};
  background: ${({ $active }) => ($active ? "rgba(37,99,235,0.08)" : "#fff")};
  color: #0f172a;
  border-radius: 999px;
  padding: 4px 8px;
  font-size: 13px;
  line-height: 1;
  cursor: pointer;
`;
const ReactWrap = styled.div`
  position: relative;
  display: inline-flex;
  align-items: center;
`;
const ReactBtn = styled.button`
  display: inline-flex;
  align-items: center;
  gap: 6px;
  border: 1px solid var(--border);
  background: #fff;
  color: #111827;
  padding: 6px 10px;
  border-radius: 999px;
  cursor: pointer;
  font-size: 13px;
`;

const MentionChip = styled.a`
  display: inline-block;
  background: rgba(37, 99, 235, 0.1);
  border: 1px solid var(--border);
  color: var(--accent);
  padding: 0 6px;
  border-radius: 999px;
  text-decoration: none;
  font-weight: 600;
`;

const SmileIcon: React.FC = () => (
  <span role="img" aria-label="react">
    😊
  </span>
);

function injectMentionsMarkdown(
  text: string,
  mentionIds: string[] | undefined,
  usersById: Record<string, { displayName?: string; username?: string }>
) {
  if (!mentionIds?.length) return text;
  const esc = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

  let out = text;

  for (const id of mentionIds) {
    const u = usersById[id];
    if (!u) continue;

    const tokens = Array.from(
      new Set(
        [
          u.displayName ? `@${u.displayName}` : undefined,
          u.username ? `@${u.username}` : undefined,
        ].filter(Boolean) as string[]
      )
    );

    for (const tok of tokens) {
      const re = new RegExp(`(^|\\s)${esc(tok)}(?!\\S)`, "g");
      out = out.replace(re, (_m, pre) => `${pre}[${tok}](/user/${id})`);
    }
  }

  return out;
}

export default function Comment({ comment }: { comment: CommentT }) {
  const author = useUsers((s) => s.getById(comment.authorId));
  const [showReply, setShowReply] = useState(false);

  const getAtt = useAttachments((s) => s.getById);
  const attachments = (comment.attachments || [])
    .map((id) => getAtt(id))
    .filter(Boolean) as any[];

  const { toggle, hasReacted } = useEmojiReactions();
  const reactionEntries = useMemo(
    () => Object.entries(comment.reactions || {}),
    [comment.reactions]
  );

  const usersById = useUsers((s) => s.users);
  const contentMD = useMemo(
    () => injectMentionsMarkdown(comment.content, comment.mentions, usersById),
    [comment.content, comment.mentions, usersById]
  );

  const reactorNames = (ids: string[]) =>
    ids
      .map((id) => usersById[id]?.displayName || usersById[id]?.username || id)
      .join(", ");

  return (
    <>
      <Row>
        <Avatar src={author?.avatar} alt={author?.displayName} />
        <Bubble>
          <div style={{ display: "flex", alignItems: "baseline", gap: 6 }}>
            <Name>{author?.displayName || "Unknown"}</Name>
            <Meta>
              {timeAgo(comment.timestamp)}
              {comment.isEdited ? " · edited" : ""}
            </Meta>
          </div>

          <Content>
            <ReactMarkdown
              remarkPlugins={[remarkGfm]}
              components={{
                a({ href, children }) {
                  if (href?.startsWith("/user/")) {
                    return (
                      <MentionChip href={href as string} title="View profile">
                        {children}
                      </MentionChip>
                    );
                  }
                  return (
                    <a href={href as string} target="_blank" rel="noreferrer">
                      {children}
                    </a>
                  );
                },
                p({ children }) {
                  return <p style={{ margin: 0 }}>{children}</p>;
                },
              }}
            >
              {contentMD}
            </ReactMarkdown>
          </Content>

          {!!attachments.length && (
            <Files>
              {attachments.map((a) => {
                const url = `http://localhost:4000/static/${a.path}`;
                const isImg = a.type?.startsWith("image/");
                return isImg ? (
                  <a key={a.id} href={url} target="_blank" rel="noreferrer">
                    <Img src={url} alt={a.originalName || a.filename} />
                  </a>
                ) : (
                  <FileCard
                    key={a.id}
                    href={url}
                    target="_blank"
                    rel="noreferrer"
                    title={a.originalName || a.filename}
                  >
                    <div
                      style={{
                        fontSize: 13,
                        overflow: "hidden",
                        textOverflow: "ellipsis",
                        whiteSpace: "nowrap",
                      }}
                    >
                      {a.originalName || a.filename}
                    </div>
                    <Small>
                      {a.type || "file"} · {formatBytes(a.size)}
                    </Small>
                  </FileCard>
                );
              })}
            </Files>
          )}

          {reactionEntries.length > 0 && (
            <Reactions>
              {reactionEntries.map(([emoji, ids]) => {
                const count = Array.isArray(ids) ? ids.length : 0;
                const title =
                  Array.isArray(ids) && ids.length
                    ? reactorNames(ids as string[])
                    : "";
                return (
                  <Pill
                    key={emoji}
                    title={title}
                    $active={hasReacted(comment.id, emoji)}
                    onClick={() => toggle(comment.id, emoji)}
                  >
                    {emoji} {count}
                  </Pill>
                );
              })}
            </Reactions>
          )}

          <Actions>
            <Action onClick={() => setShowReply((v) => !v)}>
              {showReply ? "Cancel" : "Reply"}
            </Action>

            <EmojiPicker onSelect={(emo) => toggle(comment.id, emo)} />
          </Actions>

          {showReply && (
            <div style={{ marginTop: 8 }}>
              <CommentForm
                parentId={comment.id}
                placeholder={`Reply to ${author?.displayName || "this user"}…`}
                onSubmitted={() => setShowReply(false)}
              />
            </div>
          )}
        </Bubble>
      </Row>

      <ReplyThread parentId={comment.id} level={1} />
    </>
  );
}
