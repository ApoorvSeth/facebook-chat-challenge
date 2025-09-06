import { useMemo, useState } from "react";
import styled from "styled-components";
import { useComments } from "@/hooks/useComments";
import Comment from "./Comment";

const Wrap = styled.div<{ $level: number }>`
  margin-left: ${({ $level }) => Math.min($level, 6) * 16}px;
  border-left: 2px solid var(--border);
  padding-left: 10px;
  margin-top: 4px;
`;
const Link = styled.button`
  border: 0;
  background: transparent;
  color: var(--accent);
  cursor: pointer;
  padding: 0;
  font-size: 13px;
  margin: 4px 0;
  &:hover {
    text-decoration: underline;
  }
`;

interface Props {
  parentId: string;
  level: number;
}

export default function ReplyThread({ parentId, level }: Props) {
  const { comments } = useComments();
  const parent = comments[parentId];
  const [open, setOpen] = useState(true);
  const [visible, setVisible] = useState(2);

  const children = useMemo(() => {
    if (!parent?.replies?.length) return [];
    const arr = parent.replies
      .map((id) => comments[id])
      .filter(Boolean)
      .sort(
        (a, b) =>
          new Date(a.timestamp).getTime() - new Date(b.timestamp).getTime()
      );
    return arr;
  }, [parent?.replies, comments]);

  const total = children.length;
  if (!parent || total === 0) return null;

  const showMore = open && visible < total;

  return (
    <Wrap $level={level}>
      {!open ? (
        <Link onClick={() => setOpen(true)}>
          View {total} repl{total === 1 ? "y" : "ies"}
        </Link>
      ) : (
        <>
          <Link onClick={() => setOpen(false)}>
            Hide repl{total === 1 ? "y" : "ies"}
          </Link>
          {children.slice(0, visible).map((child) => (
            <div key={child.id}>
              <Comment comment={child} />
              <ReplyThread parentId={child.id} level={level + 1} />
            </div>
          ))}
          {showMore && (
            <Link onClick={() => setVisible((v) => Math.min(v + 5, total))}>
              Show more replies ({total - visible})
            </Link>
          )}
        </>
      )}
    </Wrap>
  );
}
