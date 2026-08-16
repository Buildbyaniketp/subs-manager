// The local profile.
//
// This is NOT an account. There is no server, no sign-up, no email, no password
// and nothing leaves the browser — SPEC.md §4 cuts accounts because every one of
// them delays the first meaningful number past sixty seconds. A name, a picture
// and a set of interests kept in localStorage cost nothing and gate nothing: the
// app works identically whether or not you ever open this panel.
//
// The picture is the one thing here that needs care. localStorage holds roughly
// 5 MB of *string*, and a photo straight off a phone camera is several megabytes
// before base64 inflates it by a third. Storing one raw would blow the quota and
// take every subscription down with it. So it is drawn to a canvas, cropped
// square, resized to 192px and re-encoded as JPEG first — about 12 KB.

const AVATAR_SIZE = 192;
const AVATAR_QUALITY = 0.82;
const MAX_SOURCE_BYTES = 12 * 1024 * 1024;

export function emptyProfile() {
  return { name: '', avatar: null, likes: [] };
}

function loadImage(src) {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = () => reject(new Error("That image couldn't be read."));
    img.src = src;
  });
}

/**
 * Turn a picked file into a small square data URI.
 * Throws with a readable message rather than letting a decode failure escape.
 */
export async function readAvatar(file) {
  if (!file.type.startsWith('image/')) {
    throw new Error('Pick an image file — a JPG, PNG or WebP.');
  }
  if (file.size > MAX_SOURCE_BYTES) {
    throw new Error('That image is very large. Try one under 12 MB.');
  }

  const url = URL.createObjectURL(file);
  try {
    const img = await loadImage(url);
    if (!img.width || !img.height) throw new Error("That image couldn't be read.");

    const canvas = document.createElement('canvas');
    canvas.width = AVATAR_SIZE;
    canvas.height = AVATAR_SIZE;
    const ctx = canvas.getContext('2d');

    // Cover-crop: scale so the shorter edge fills the square, centre the rest.
    const scale = Math.max(AVATAR_SIZE / img.width, AVATAR_SIZE / img.height);
    const width = img.width * scale;
    const height = img.height * scale;
    ctx.drawImage(img, (AVATAR_SIZE - width) / 2, (AVATAR_SIZE - height) / 2, width, height);

    return canvas.toDataURL('image/jpeg', AVATAR_QUALITY);
  } finally {
    URL.revokeObjectURL(url);
  }
}

/** Up to two letters from a display name, for the avatar fallback. */
export function initials(name) {
  const words = String(name ?? '').trim().split(/\s+/).filter(Boolean);
  if (words.length === 0) return '';
  if (words.length === 1) return words[0].slice(0, 2).toUpperCase();
  return (words[0][0] + words[1][0]).toUpperCase();
}

export function hasProfile(profile) {
  return Boolean(profile?.name || profile?.avatar || profile?.likes?.length);
}
