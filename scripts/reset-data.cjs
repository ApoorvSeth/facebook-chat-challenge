const fs = require('fs/promises');
const path = require('path');

const DATA = path.join(__dirname, '..', 'data');
const COMMENTS = path.join(DATA, 'comments.json');
const ATTACH = path.join(DATA, 'attachments.json');
const NOTIFS = path.join(DATA, 'notifications.json');
const UPLOADS = path.join(DATA, 'uploads');
const IMG = path.join(UPLOADS, 'images');
const DOC = path.join(UPLOADS, 'documents');
const THM = path.join(UPLOADS, 'thumbnails');

async function writeJSON(p, obj) {
  await fs.writeFile(p, JSON.stringify(obj, null, 2), 'utf-8');
}

async function emptyDir(dir) {
  await fs.rm(dir, { recursive: true, force: true });
  await fs.mkdir(dir, { recursive: true });
}

async function main() {
  await fs.mkdir(DATA, { recursive: true });
  await writeJSON(COMMENTS, { comments: {}, metadata: { totalComments: 0, lastUpdated: new Date().toISOString() } });
  await writeJSON(ATTACH, { attachments: {} });
  await writeJSON(NOTIFS, { notifications: [] });

  await emptyDir(IMG);
  await emptyDir(DOC);
  await emptyDir(THM);

  console.log('✅ Data reset complete');
}

main().catch((e) => { console.error(e); process.exit(1); });
