// scripts/seed-data.js
const fs = require('fs-extra')
const path = require('path')
const DATA = path.join(__dirname, '..', 'data')

const USERS = path.join(DATA, 'users.json')
const COMMENTS = path.join(DATA, 'comments.json')
const ATTACH = path.join(DATA, 'attachments.json')
const NOTIFS = path.join(DATA, 'notifications.json')

const now = new Date().toISOString()

function genId(p) { return `${p}_${Math.random().toString(36).slice(2, 9)}` }

async function main() {
  await fs.ensureDir(DATA)

  // Users (keep existing if present)
  let users = { users: {} }
  if (await fs.pathExists(USERS)) users = await fs.readJSON(USERS)
  users.users.user_001 ||= {
    id: 'user_001', username: 'me', displayName: 'Me', avatar: 'avatars/me.jpg', isOnline: true, lastSeen: now,
  }
  users.users.user_002 ||= {
    id: 'user_002', username: 'jane', displayName: 'Jane Doe', avatar: 'avatars/jane.jpg', isOnline: true, lastSeen: now,
  }
  await fs.writeJSON(USERS, users, { spaces: 2 })

  // Comments
  const c1 = genId('comment')
  const c2 = genId('comment')
  const comments = {
    comments: {
      [c1]: {
        id: c1, parentId: null, authorId: 'user_001',
        content: 'Hello **world**! @Jane Doe welcome 🎉',
        timestamp: now, attachments: [], reactions: { '👍': ['user_002'] },
        mentions: ['user_002'], isEdited: false, editedAt: null, replies: [c2],
      },
      [c2]: {
        id: c2, parentId: c1, authorId: 'user_002',
        content: 'Thanks! replying to @me', timestamp: now,
        attachments: [], reactions: {}, mentions: ['user_001'], isEdited: false, editedAt: null, replies: [],
      }
    },
    metadata: { totalComments: 2, lastUpdated: now }
  }
  await fs.writeJSON(COMMENTS, comments, { spaces: 2 })

  await fs.writeJSON(ATTACH, { attachments: {} }, { spaces: 2 })

  await fs.writeJSON(NOTIFS, {
    notifications: [
      { id: genId('notif'), userId: 'user_002', actorId: 'user_001', commentId: c1, createdAt: now, read: false },
      { id: genId('notif'), userId: 'user_001', actorId: 'user_002', commentId: c2, createdAt: now, read: false },
    ]
  }, { spaces: 2 })

  console.log('✅ seeded users/comments/notifications')
}
main().catch(e => { console.error(e); process.exit(1) })
