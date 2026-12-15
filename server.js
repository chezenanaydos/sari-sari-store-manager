// Zen Store - tiny zero-dependency Node static server for the draft layout.
// Run with: node server.js   (optional: set PORT to use a different port)

const http = require('http');
const fs = require('fs');
const path = require('path');

const PORT = Number(process.env.PORT) || 3000;
const HOST = process.env.HOST || '127.0.0.1';
const ROOT_DIR = path.resolve(__dirname);

const MIME_TYPES = {
    '.html': 'text/html; charset=utf-8',
    '.css': 'text/css; charset=utf-8',
    '.js': 'application/javascript; charset=utf-8',
    '.json': 'application/json; charset=utf-8',
    '.svg': 'image/svg+xml',
    '.png': 'image/png',
    '.jpg': 'image/jpeg',
    '.jpeg': 'image/jpeg',
    '.gif': 'image/gif',
    '.webp': 'image/webp',
    '.ico': 'image/x-icon',
    '.woff': 'font/woff',
    '.woff2': 'font/woff2',
    '.ttf': 'font/ttf',
    '.txt': 'text/plain; charset=utf-8'
};

function send(res, status, body, headers = {}) {
    res.writeHead(status, {
        'Content-Type': 'text/plain; charset=utf-8',
        'Cache-Control': 'no-store',
        ...headers
    });
    res.end(body);
}

const server = http.createServer((req, res) => {
    if (req.method !== 'GET' && req.method !== 'HEAD') {
        send(res, 405, '405 Method Not Allowed', { Allow: 'GET, HEAD' });
        return;
    }

    let pathname;
    try {
        const reqUrl = new URL(req.url || '/', `http://${req.headers.host || 'localhost'}`);
        pathname = decodeURIComponent(reqUrl.pathname);
    } catch {
        send(res, 400, '400 Bad Request');
        return;
    }

    // "/" and any folder request fall through to that folder's index.html.
    let filePath = path.resolve(ROOT_DIR, '.' + pathname);
    const isInsideRoot = filePath === ROOT_DIR || filePath.startsWith(ROOT_DIR + path.sep);
    if (!isInsideRoot) {
        send(res, 403, '403 Forbidden');
        return;
    }

    fs.stat(filePath, (statErr, stats) => {
        if (statErr) {
            send(res, 404, '404 Not Found');
            return;
        }

        if (stats.isDirectory()) {
            filePath = path.join(filePath, 'index.html');
        }

        // Never serve dotfiles such as .git, even if one ends up in the folder.
        const relative = path.relative(ROOT_DIR, filePath);
        if (relative.split(path.sep).some((part) => part.startsWith('.'))) {
            send(res, 404, '404 Not Found');
            return;
        }

        fs.readFile(filePath, (readErr, data) => {
            if (readErr) {
                send(res, 404, '404 Not Found');
                return;
            }
            const ext = path.extname(filePath).toLowerCase();
            res.writeHead(200, {
                'Content-Type': MIME_TYPES[ext] || 'application/octet-stream',
                'Cache-Control': 'no-store',
                'Content-Length': data.length
            });
            res.end(req.method === 'HEAD' ? undefined : data);
        });
    });
});

server.on('error', (err) => {
    if (err.code === 'EADDRINUSE') {
        console.error(`Port ${PORT} is already being used by another program.`);
        console.error(`Try a different port: PowerShell -> $env:PORT=3001; node server.js`);
        process.exit(1);
    }
    throw err;
});

server.listen(PORT, HOST, () => {
    console.log('');
    console.log('  Zen Store draft server is running.');
    console.log(`  Open in browser: http://localhost:${PORT}`);
    console.log('  Press Ctrl+C to stop.');
    console.log('');
});
