const fs = require('fs-extra')
const path = require('path')

const DATA = path.join(__dirname, '..', 'data')
const COMMENTS = path.join(DATA, 'comments.json')
const ATTACH = path.join(DATA, 'attachments.json')
const NOTIFS = path.join(DATA, 'notifications.json')
const UPLOADS = path.join(DATA, 'uploads')
const IMG = path.join(UPLOADS, 'images')
const DOC = path.join(UPLOADS, 'documents')
const THM = path.join(UPLOADS, 'thumbnails')

async function main() {
  await fs.ensureDir(DATA)
  await fs.writeJSON(COMMENTS, { comments: {}, metadata: { totalComments: 0, lastUpdated: new Date().toISOString() } }, { spaces: 2 })
  await fs.writeJSON(ATTACH, { attachments: {} }, { spaces: 2 })
  await fs.writeJSON(NOTIFS, { notifications: [] }, { spaces: 2 })
  await fs.emptyDir(IMG); await fs.emptyDir(DOC); await fs.emptyDir(THM)
  console.log('✅ data reset')
}
main().catch(e => { console.error(e); process.exit(1) })
