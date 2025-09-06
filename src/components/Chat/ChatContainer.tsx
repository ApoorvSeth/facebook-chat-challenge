import { useEffect, useState } from "react";
import styled from "styled-components";
import { getUsers } from "@/services/userService";
import { getComments } from "@/services/commentService";
import { useUsers } from "@/hooks/useUsers";
import { useComments } from "@/hooks/useComments";
import CommentForm from "./CommentForm";
import { getAttachments } from "@/services/fileService";
import { useAttachments } from "@/hooks/useAttachments";
import { getNotifications } from "@/services/notificationService";
import { useNotifications } from "@/hooks/useNotifications";
import { CURRENT_USER_ID } from "@/utils/currentUser";

import List from "./CommentList";
import { toast } from "react-hot-toast";

const Box = styled.div`
  max-width: 720px;
  margin: 24px auto;
  padding: 16px;
  border: 1px solid var(--border);
  border-radius: 12px;
  background: #fff;
`;

const Header = styled.div`
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  margin-bottom: 12px;
`;

const Title = styled.h1`
  margin: 0;
  font-size: 18px;
  font-weight: 700;
  letter-spacing: -0.01em;
`;

const Actions = styled.div`
  display: flex;
  align-items: center;
  gap: 8px;
`;

const IconBtn = styled.button`
  position: relative;
  appearance: none;
  border: 1px solid var(--border);
  background: #fff;
  color: #111827;
  border-radius: 999px;
  padding: 6px 10px;
  font-size: 14px;
  cursor: pointer;
  &:hover {
    background: var(--hover);
  }
`;

const Badge = styled.span<{ $count: number }>`
  position: absolute;
  top: -6px;
  right: -6px;
  min-width: 18px;
  height: 18px;
  padding: 0 5px;
  border-radius: 9px;
  background: #ef4444;
  color: #fff;
  font-size: 12px;
  line-height: 18px;
  text-align: center;
  display: ${({ $count }) => ($count ? "inline-block" : "none")};
`;

const SrOnly = styled.span`
  position: absolute;
  left: -9999px;
  width: 1px;
  height: 1px;
  overflow: hidden;
`;

export default function ChatContainer() {
  const loadUsers = useUsers((s) => s.load);
  const loadComments = useComments((s) => s.load);
  const [loading, setLoading] = useState(true);
  const loadAttachments = useAttachments((s) => s.load);
  const addNotifs = useNotifications((s) => s.addMany);
  const unread = useNotifications((s) => s.unreadCount(CURRENT_USER_ID));
  const markAll = useNotifications((s) => s.markAllRead);

  useEffect(() => {
    (async () => {
      try {
        const users = await getUsers();
        loadUsers(users);
        const comments = await getComments();
        loadComments(comments);
        const atts = await getAttachments();
        loadAttachments(atts);
        const n = await getNotifications();
        addNotifs(n.notifications || []);
      } catch (e) {
        console.error(e);
        toast.error('Something went wrong. Please try again.')
      } finally {
        setLoading(false);
      }
    })();
  }, [loadUsers, loadComments, loadAttachments]);

  return (
    <Box>
      <Header>
        <Title>Facebook-style Chat (basic)</Title>
        <Actions>
          <IconBtn
            type="button"
            aria-label={`Notifications (${unread})`}
            onClick={() => markAll(CURRENT_USER_ID)}
          >
            🔔
            <Badge aria-hidden="true" $count={unread}>
              {unread}
            </Badge>
            <SrOnly aria-live="polite">
              {unread
                ? `${unread} unread notifications`
                : "No unread notifications"}
            </SrOnly>
          </IconBtn>
        </Actions>
      </Header>
      <CommentForm />
      <div style={{ height: 8 }} />
      {loading ? <div>Loading…</div> : <List />}
    </Box>
  );
}
