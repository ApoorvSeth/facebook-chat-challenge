const fs = require('fs/promises');
const path = require('path');

const DATA = path.join(__dirname, '..', 'data');
const USERS = path.join(DATA, 'users.json');
const COMMENTS = path.join(DATA, 'comments.json');
const ATTACH = path.join(DATA, 'attachments.json');
const NOTIFS = path.join(DATA, 'notifications.json');

const now = new Date().toISOString();
const genId = (p) => `${p}_${Math.random().toString(36).slice(2, 9)}`;

async function readJSON(p, fallback) {
  try { return JSON.parse(await fs.readFile(p, 'utf-8')); } catch { return fallback; }
}

async function writeJSON(p, obj) {
  await fs.writeFile(p, JSON.stringify(obj, null, 2), 'utf-8');
}

async function main() {
  await fs.mkdir(DATA, { recursive: true });

  const users = await readJSON(USERS, { users: {} });
  users.users.user_001 ||= {
    id: 'user_001', username: 'me', displayName: 'Me',
    avatar: 'avatars/me.jpg', isOnline: true, lastSeen: now
  };
  users.users.user_002 ||= {
    id: 'user_002', username: 'jane', displayName: 'Jane Doe',
    avatar: 'avatars/jane.jpg', isOnline: true, lastSeen: now
  };
  await writeJSON(USERS, users);

  // Comments: simple parent + reply
  const c1 = genId('comment');
  const c2 = genId('comment');
  const comments = {
    comments: {
      [c1]: {
        id: c1, parentId: null, authorId: 'user_001',
        content: 'Hello **world**! @Jane Doe welcome 🎉',
        timestamp: now, attachments: [], reactions: { '👍': ['user_002'] },
        mentions: ['user_002'], isEdited: false, editedAt: null, replies: [c2]
      },
      [c2]: {
        id: c2, parentId: c1, authorId: 'user_002',
        content: 'Thanks! replying to @me',
        timestamp: now, attachments: [], reactions: {},
        mentions: ['user_001'], isEdited: false, editedAt: null, replies: []
      }
    },
    metadata: { totalComments: 2, lastUpdated: now }
  };
  await writeJSON(COMMENTS, comments);

  // Attachments (empty)
  await writeJSON(ATTACH, { attachments: {} });

  // Notifications seed
  await writeJSON(NOTIFS, {
    notifications: [
      { id: genId('notif'), userId: 'user_002', actorId: 'user_001', commentId: c1, createdAt: now, read: false },
      { id: genId('notif'), userId: 'user_001', actorId: 'user_002', commentId: c2, createdAt: now, read: false }
    ]
  });

  console.log('✅ Seeded users, comments, notifications');
}

main().catch((e) => { console.error(e); process.exit(1); });
