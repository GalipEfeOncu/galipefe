import { createHash } from 'node:crypto';
import { mkdir, readFile, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { projectSlug } from '../src/utils/projectSlug.js';
import { SITE_URL, resolveShareImage } from '../src/hooks/shareImage.js';

const DATA_URL_PATTERN = /^data:image\/(?:webp|jpe?g|png);base64,([a-z0-9+/\s]+={0,2})\s*$/i;

// JPEG start-of-frame markers; C4, C8 and CC share the range but carry no size.
const isJpegFrameMarker = (marker) => marker >= 0xc0 && marker <= 0xcf && ![0xc4, 0xc8, 0xcc].includes(marker);

function jpegSize(bytes) {
    let offset = 2;
    while (offset + 9 <= bytes.length) {
        if (bytes[offset] !== 0xff) return null;
        const marker = bytes[offset + 1];
        if (marker === 0xff) {
            offset += 1;
        } else if (isJpegFrameMarker(marker)) {
            return { width: bytes.readUInt16BE(offset + 7), height: bytes.readUInt16BE(offset + 5) };
        } else {
            offset += 2 + bytes.readUInt16BE(offset + 2);
        }
    }
    return null;
}

function webpSize(bytes) {
    if (bytes.length < 30) return null;
    const chunk = bytes.toString('latin1', 12, 16);
    if (chunk === 'VP8X') return { width: bytes.readUIntLE(24, 3) + 1, height: bytes.readUIntLE(27, 3) + 1 };
    if (chunk === 'VP8 ') return { width: bytes.readUInt16LE(26) & 0x3fff, height: bytes.readUInt16LE(28) & 0x3fff };
    if (chunk === 'VP8L') {
        const bits = bytes.readUInt32LE(21);
        return { width: (bits & 0x3fff) + 1, height: ((bits >>> 14) & 0x3fff) + 1 };
    }
    return null;
}

/** Reads the real format and pixel size from the file header, or returns null. */
export function readImageInfo(bytes) {
    let extension;
    let size;
    if (bytes.length >= 24 && bytes.toString('latin1', 0, 8) === '\x89PNG\r\n\x1a\n') {
        extension = 'png';
        size = { width: bytes.readUInt32BE(16), height: bytes.readUInt32BE(20) };
    } else if (bytes.length >= 4 && bytes[0] === 0xff && bytes[1] === 0xd8) {
        extension = 'jpg';
        size = jpegSize(bytes);
    } else if (bytes.toString('latin1', 0, 4) === 'RIFF' && bytes.toString('latin1', 8, 12) === 'WEBP') {
        extension = 'webp';
        size = webpSize(bytes);
    }
    return size?.width > 0 && size?.height > 0 ? { extension, ...size } : null;
}

/** Decodes a base64 raster data URL. Returns null when it is unsupported or damaged. */
export function decodeImageDataUrl(value) {
    const match = DATA_URL_PATTERN.exec(value);
    if (!match) return null;
    const bytes = Buffer.from(match[1], 'base64');
    const info = readImageInfo(bytes);
    return info ? { bytes, ...info } : null;
}

/**
 * Writes embedded covers to dist/assets/projects and returns the projects with
 * `image` pointing at the file. Covers that cannot be decoded keep their value.
 */
export async function extractProjectImages(projects, distDirectory, warn = console.warn) {
    return Promise.all(projects.map(async (project) => {
        if (typeof project.image !== 'string' || !/^\s*data:/i.test(project.image)) return project;

        const slug = projectSlug(project);
        const image = decodeImageDataUrl(project.image.trim());
        if (!image) {
            warn(`[prerender] The embedded cover of project "${slug}" is not a readable WebP, JPEG or PNG; it stays inline.`);
            return project;
        }

        const hash = createHash('sha256').update(image.bytes).digest('hex').slice(0, 10);
        const fileName = `${slug}-${hash}.${image.extension}`;
        const directory = path.join(distDirectory, 'assets', 'projects');
        await mkdir(directory, { recursive: true });
        await writeFile(path.join(directory, fileName), image.bytes);
        return { ...project, image: `/assets/projects/${fileName}` };
    }));
}

/**
 * Resolves the share image of a project page. The size is added when the file
 * is part of this build; covers on other hosts are not downloaded to measure them.
 */
export async function projectShareImage(project, distDirectory) {
    const url = resolveShareImage(project.image);
    if (!url) return undefined;
    const image = { url, alt: project.title };
    const { origin, pathname } = new URL(url);
    if (origin !== SITE_URL) return image;

    try {
        const info = readImageInfo(await readFile(path.join(distDirectory, decodeURIComponent(pathname))));
        return info ? { ...image, width: info.width, height: info.height } : image;
    } catch {
        return image;
    }
}
