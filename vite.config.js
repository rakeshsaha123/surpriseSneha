import fs from 'node:fs';
import path from 'node:path';
import { defineConfig } from 'vite';

const IMAGE_EXTS = new Set(['.jpg', '.jpeg', '.png', '.webp', '.avif', '.gif']);

function scanImageDir(absDir, urlPrefix) {
  if (!fs.existsSync(absDir)) return [];
  const entries = fs.readdirSync(absDir, { withFileTypes: true });
  const results = [];
  for (const entry of entries) {
    if (entry.isDirectory()) {
      results.push(...scanImageDir(path.join(absDir, entry.name), `${urlPrefix}/${entry.name}`));
    } else if (entry.isFile()) {
      const ext = path.extname(entry.name).toLowerCase();
      if (IMAGE_EXTS.has(ext)) {
        results.push(encodeURI(`${urlPrefix}/${entry.name}`));
      }
    }
  }
  return results.sort();
}

function getMimeType(filePath) {
  const ext = path.extname(filePath).toLowerCase();
  if (ext === '.jpg' || ext === '.jpeg') return 'image/jpeg';
  if (ext === '.png') return 'image/png';
  if (ext === '.webp') return 'image/webp';
  if (ext === '.avif') return 'image/avif';
  if (ext === '.gif') return 'image/gif';
  return 'application/octet-stream';
}

function autoPhotoDiscoveryPlugin() {
  const virtualId = 'virtual:user-photos';
  const resolvedVirtualId = '\0' + virtualId;
  let rootDir = process.cwd();

  const collectAllPhotos = () => {
    const rootPhotoDir = path.join(rootDir, 'photo');
    const publicPhotoDir = path.join(rootDir, 'public', 'photo');
    const snehaDir = path.join(rootDir, 'public', 'images', 'sneha');

    return {
      photoFolder: [
        ...scanImageDir(rootPhotoDir, '/photo'),
        ...scanImageDir(publicPhotoDir, '/photo')
      ],
      snehaFolder: scanImageDir(snehaDir, '/images/sneha')
    };
  };

  return {
    name: 'auto-photo-discovery',
    configResolved(config) {
      rootDir = config.root;
    },
    resolveId(id) {
      if (id === virtualId) return resolvedVirtualId;
    },
    load(id) {
      if (id === resolvedVirtualId) {
        const discovered = collectAllPhotos();
        return `export const discoveredPhotos = ${JSON.stringify(discovered)};`;
      }
    },
    configureServer(server) {
      const rootPhotoDir = path.join(rootDir, 'photo');
      const publicPhotoDir = path.join(rootDir, 'public', 'photo');

      server.watcher.add(rootPhotoDir);
      server.watcher.add(publicPhotoDir);

      const invalidatePhotos = (filePath) => {
        if (filePath.includes(`${path.sep}photo${path.sep}`)) {
          const mod = server.moduleGraph.getModuleById(resolvedVirtualId);
          if (mod) {
            server.moduleGraph.invalidateModule(mod);
            server.ws.send({ type: 'full-reload' });
          }
        }
      };

      server.watcher.on('add', invalidatePhotos);
      server.watcher.on('unlink', invalidatePhotos);

      server.middlewares.use('/photo/', (req, res, next) => {
        const reqPath = decodeURIComponent((req.url || '').split('?')[0]);
        const safeRel = reqPath.replace(/^\/+/, '');
        const candidate = path.resolve(rootPhotoDir, safeRel);
        if (candidate.startsWith(rootPhotoDir) && fs.existsSync(candidate) && fs.statSync(candidate).isFile()) {
          res.setHeader('Content-Type', getMimeType(candidate));
          fs.createReadStream(candidate).pipe(res);
          return;
        }
        next();
      });
    },
    closeBundle() {
      const rootPhotoDir = path.join(rootDir, 'photo');
      const distPhotoDir = path.join(rootDir, 'dist', 'photo');
      if (!fs.existsSync(rootPhotoDir)) return;

      const copyImages = (src, dest) => {
        const items = fs.readdirSync(src, { withFileTypes: true });
        for (const item of items) {
          const s = path.join(src, item.name);
          const d = path.join(dest, item.name);
          if (item.isDirectory()) {
            copyImages(s, d);
          } else if (item.isFile() && IMAGE_EXTS.has(path.extname(item.name).toLowerCase())) {
            fs.mkdirSync(dest, { recursive: true });
            fs.copyFileSync(s, d);
          }
        }
      };
      copyImages(rootPhotoDir, distPhotoDir);
    }
  };
}

export default defineConfig({
  base: process.env.GITHUB_ACTIONS ? '/surpriseSneha/' : '/',
  plugins: [autoPhotoDiscoveryPlugin()]
});
