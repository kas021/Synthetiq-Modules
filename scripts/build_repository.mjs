import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';

const root = path.resolve(import.meta.dirname, '..');
const catalogue = JSON.parse(fs.readFileSync(path.join(root, 'catalogue.json'), 'utf8'));
const privateJwkRaw = process.env.MODULE_REPOSITORY_SIGNING_JWK;
if (!privateJwkRaw) throw new Error('MODULE_REPOSITORY_SIGNING_JWK is required');
const privateJwk = JSON.parse(privateJwkRaw);
const privateKey = crypto.createPrivateKey({ key: privateJwk, format: 'jwk' });
// Public half only (never d). Informational: it is not part of any signed message,
// so clients must pin the key rather than trust the value shipped in repository.json.
const publicKeyJwk = {
  kty: privateJwk.kty,
  crv: privateJwk.crv,
  x: privateJwk.x,
  y: privateJwk.y,
};
const existingIndexPath = path.join(root, 'repository.json');
const existingIndex = fs.existsSync(existingIndexPath)
  ? JSON.parse(fs.readFileSync(existingIndexPath, 'utf8'))
  : null;
const existingPublishedAtMs = existingIndex?.publishedAtMs ?? null;
const publishedAtMs = Number(process.env.PUBLISHED_AT_MS || existingPublishedAtMs || Date.now());
const releaseBase = 'https://github.com/kas021/Synthetiq-Modules/releases/download';

function sha256(file) {
  return crypto.createHash('sha256').update(fs.readFileSync(file)).digest('hex');
}

function sign(message) {
  return crypto.sign('sha256', Buffer.from(message, 'utf8'), {
    key: privateKey,
    dsaEncoding: 'ieee-p1363',
  }).toString('base64');
}

function zipEntries(file) {
  return execFileSync('unzip', ['-Z1', file], { encoding: 'utf8' })
    .split('\n').map((line) => line.trim()).filter(Boolean);
}

function readManifest(file) {
  const entries = zipEntries(file);
  for (const entry of entries) {
    if (entry.includes('..') || entry.startsWith('/') || entry.includes('\\')) {
      throw new Error(`${path.basename(file)} contains an unsafe path: ${entry}`);
    }
  }
  const candidates = entries.filter((entry) => {
    const depth = entry.split('/').filter(Boolean).length;
    return entry.endsWith('.json') && depth <= 2 &&
      !entry.toLowerCase().includes('metadata');
  });
  for (const entry of candidates) {
    try {
      const decoded = JSON.parse(execFileSync('unzip', ['-p', file, entry], { encoding: 'utf8' }));
      if (decoded.id || decoded.moduleId) return decoded;
    } catch (_) {}
  }
  throw new Error(`${path.basename(file)} has no valid root module manifest`);
}

function text(value) {
  const result = value == null ? '' : String(value).trim();
  return result || null;
}

function versionOf(manifest) {
  return text(manifest.moduleVersion) || text(manifest.version) || text(manifest.config?.moduleVersion);
}

function valueOf(manifest, key) {
  return manifest[key] ?? manifest.config?.[key];
}

function compareVersions(left, right) {
  const a = String(left).split(/[^0-9]+/).filter(Boolean).map(Number);
  const b = String(right).split(/[^0-9]+/).filter(Boolean).map(Number);
  const length = Math.max(a.length, b.length);
  for (let i = 0; i < length; i += 1) {
    const difference = (a[i] ?? 0) - (b[i] ?? 0);
    if (difference !== 0) return Math.sign(difference);
  }
  return 0;
}

function packagePath(tag, file) {
  return `/kas021/Synthetiq-Modules/releases/download/${tag}/${encodeURIComponent(path.basename(file))}`;
}

function validatePresentation(item) {
  if (!item.presentation) return;
  if (typeof item.presentation !== 'object' || Array.isArray(item.presentation)) {
    throw new Error(`${item.file} has invalid presentation metadata`);
  }
  const iconUrl = text(item.presentation.iconUrl);
  if (!iconUrl) return;
  let parsed;
  try {
    parsed = new URL(iconUrl);
  } catch (_) {
    throw new Error(`${item.file} has an invalid presentation icon URL`);
  }
  if (parsed.protocol !== 'https:' || parsed.username || parsed.password || parsed.port) {
    throw new Error(`${item.file} presentation icon must use plain HTTPS`);
  }
  const prefix = '/kas021/Synthetiq-Modules/main/assets/module-icons/';
  if (parsed.hostname !== 'raw.githubusercontent.com' || !parsed.pathname.startsWith(prefix)) {
    throw new Error(`${item.file} presentation icon must be hosted in this repository`);
  }
  const relative = parsed.pathname.slice('/kas021/Synthetiq-Modules/main/'.length);
  const iconPath = path.join(root, relative);
  if (!fs.existsSync(iconPath)) throw new Error(`${item.file} is missing ${relative}`);
  const bytes = fs.readFileSync(iconPath);
  const pngMagic = Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]);
  if (bytes.length > 256 * 1024 || !bytes.subarray(0, 8).equals(pngMagic)) {
    throw new Error(`${relative} must be a PNG no larger than 256 KB`);
  }
}

function validateCompatibility(item) {
  if (item.compatibility == null) return;
  const value = item.compatibility;
  if (typeof value !== 'object' || Array.isArray(value)) {
    throw new Error(`${item.file} has invalid compatibility metadata`);
  }
  for (const [client, level] of Object.entries(value)) {
    if (!client || !Number.isInteger(level) || level < 0) {
      throw new Error(`${item.file} has invalid compatibility entry: ${client}`);
    }
  }
}

const metadataProviderFields = new Set(['providerID', 'version', 'type', 'kind', 'endpoint', 'config']);

function safeHttpsEndpoint(value) {
  if (typeof value !== 'string' || value !== value.trim() || value.length > 2048 ||
    /[\x00-\x1f\x7f]/.test(value)) return false;
  let url;
  try {
    url = new URL(value);
  } catch (_) {
    return false;
  }
  const host = url.hostname.toLowerCase();
  return url.protocol === 'https:' && host && !url.username && !url.password &&
    (!url.port || url.port === '443') && !url.search && !url.hash && !value.includes('?') &&
    !value.includes('#') && host !== 'localhost' &&
    !['.localhost', '.local', '.lan', '.internal'].some((suffix) => host.endsWith(suffix)) &&
    !/^[0-9.]+$/.test(host) && !host.startsWith('[');
}

function canonicalConfig(config) {
  return Object.fromEntries(Object.keys(config).sort().map((key) => [key, config[key]]));
}

// Mirrors MetadataProviderDeclaration.fromJson/validate in Player V9. Stricter where
// JS and Dart JSON encodings could disagree (numbers are limited to safe integers).
function validateMetadataProviders(raw) {
  if (!Array.isArray(raw) || raw.length > 8) throw new Error('metadataProviders must be an array of at most 8 entries');
  const providerIds = new Set();
  return raw.map((entry, i) => {
    const label = `metadataProviders[${i}]`;
    if (!entry || typeof entry !== 'object' || Array.isArray(entry)) throw new Error(`${label} must be an object`);
    for (const key of Object.keys(entry)) {
      if (!metadataProviderFields.has(key)) throw new Error(`${label} has unsupported field: ${key}`);
    }
    const { providerID, version, type, kind, endpoint } = entry;
    if (typeof providerID !== 'string' || !/^[A-Za-z0-9._-]{1,100}$/.test(providerID)) throw new Error(`${label} has an invalid providerID`);
    if (providerIds.has(providerID)) throw new Error(`Duplicate metadata provider: ${providerID}`);
    providerIds.add(providerID);
    if (version !== 1) throw new Error(`${label} version must be 1`);
    if (type !== 'native') throw new Error(`${label} type must be native`);
    if (!['calendar', 'live-guide'].includes(kind)) throw new Error(`${label} kind must be calendar or live-guide`);
    if (!safeHttpsEndpoint(endpoint)) throw new Error(`${label} endpoint must be a public HTTPS URL without query or fragment`);
    const config = entry.config ?? {};
    if (typeof config !== 'object' || Array.isArray(config) || config === null || Object.keys(config).length > 16) {
      throw new Error(`${label} has invalid config`);
    }
    for (const [key, value] of Object.entries(config)) {
      const badKey = !/^[A-Za-z][A-Za-z0-9_]{0,63}$/.test(key) ||
        /token|secret|password|credential|api.?key|auth/i.test(key);
      const badValue = !(value === null || typeof value === 'boolean' ||
        (typeof value === 'number' && Number.isSafeInteger(value)) ||
        (typeof value === 'string' && value.length <= 256 && !/[\x00-\x1f\x7f]/.test(value) && value.isWellFormed()));
      if (badKey || badValue) throw new Error(`${label} has invalid config entry: ${key}`);
    }
    const canonical = canonicalConfig(config);
    if (JSON.stringify(canonical).length > 4096) throw new Error(`${label} config is too large`);
    return { providerID, version, type, kind, endpoint, config: canonical };
  });
}

// Matches MetadataProviderDeclaration.canonicalMessage (no scoreEndpoint support here).
function metadataProviderMessage(index, provider) {
  return ['metadata-provider-v1', String(index.schemaVersion), index.repositoryId,
    String(index.publishedAtMs), provider.providerID, String(provider.version), provider.type,
    provider.kind, provider.endpoint, JSON.stringify(canonicalConfig(provider.config))].join('\n');
}

const metadataProviders = catalogue.metadataProviders === undefined
  ? null
  : validateMetadataProviders(catalogue.metadataProviders);

const ids = new Set();
const identities = new Set();
const identityNumbers = new Set();
const modules = catalogue.modules.map((item) => {
  validatePresentation(item);
  validateCompatibility(item);
  const absolute = path.join(root, item.file);
  if (!fs.existsSync(absolute)) throw new Error(`Missing ${item.file}`);
  if (fs.statSync(absolute).size > 15 * 1024 * 1024) throw new Error(`${item.file} exceeds 15 MB`);
  const manifest = readManifest(absolute);
  const moduleId = text(manifest.id) || text(manifest.moduleId);
  const moduleVersion = versionOf(manifest);
  const moduleFamilyId = text(valueOf(manifest, 'moduleFamilyId'));
  const moduleIdentity = text(valueOf(manifest, 'moduleIdentity'));
  const rawNumber = valueOf(manifest, 'moduleIdentityNumber');
  const moduleIdentityNumber = rawNumber == null ? null : Number(rawNumber);
  const contentType = (text(manifest.contentType) || 'video').toLowerCase();
  if (!moduleId || !moduleVersion) throw new Error(`${item.file} lacks id or version`);
  if (!['video', 'image', 'text', 'music'].includes(contentType)) throw new Error(`${item.file} has invalid contentType`);
  if (ids.has(moduleId)) throw new Error(`Duplicate module id: ${moduleId}`);
  ids.add(moduleId);
  if (moduleIdentity && identities.has(moduleIdentity)) throw new Error(`Duplicate identity: ${moduleIdentity}`);
  if (moduleIdentity) identities.add(moduleIdentity);
  const numberKey = moduleIdentityNumber == null ? null : `${contentType}:${moduleIdentityNumber}`;
  if (numberKey && identityNumbers.has(numberKey)) throw new Error(`Duplicate identity number: ${numberKey}`);
  if (numberKey) identityNumbers.add(numberKey);
  const digest = sha256(absolute);
  const tag = `module-${moduleId}-v${moduleVersion}`;
  const assetPath = packagePath(tag, item.file);
  const signedMessage = [moduleId, moduleVersion, moduleFamilyId ?? '', moduleIdentity ?? '',
    moduleIdentityNumber?.toString() ?? '', contentType, catalogue.minAppVersion,
    String(publishedAtMs), assetPath, digest].join('\n');
  return {
    moduleId,
    // Optional display name (the manifest's own name). Not part of any signed message.
    ...(text(manifest.name) ? { name: text(manifest.name) } : {}),
    moduleFamilyId,
    moduleIdentity,
    moduleIdentityNumber,
    contentType,
    version: moduleVersion,
    minAppVersion: catalogue.minAppVersion,
    packageUrl: `${releaseBase}/${tag}/${encodeURIComponent(path.basename(item.file))}`,
    packagePath: assetPath,
    sha256: digest,
    signature: sign(signedMessage),
    publishedAtMs,
    changelog: item.changelog ?? [],
    ...(item.presentation ? { presentation: item.presentation } : {}),
    ...(item.compatibility ? { compatibility: item.compatibility } : {}),
  };
});

const defaultModules = Object.fromEntries(
  Object.entries(catalogue.defaultModules ?? {})
    .map(([mode, moduleId]) => [String(mode).trim().toLowerCase(), String(moduleId).trim()]),
);
for (const [mode, moduleId] of Object.entries(defaultModules)) {
  if (!['video', 'image', 'music'].includes(mode)) {
    throw new Error(`Unsupported default module mode: ${mode}`);
  }
  const module = modules.find((candidate) => candidate.moduleId === moduleId);
  const validType = mode === 'image'
    ? module && ['image', 'text'].includes(module.contentType)
    : module?.contentType === mode;
  if (!validType) {
    throw new Error(`Default ${mode} module is missing or has the wrong content type: ${moduleId}`);
  }
}

const bundleAbsolute = path.join(root, catalogue.bundleFile);
const bundleHash = sha256(bundleAbsolute);
const bundleTag = `bundle-${catalogue.bundleVersion}`;
const bundlePath = packagePath(bundleTag, catalogue.bundleFile);
const bundleMessage = ['bundle', String(catalogue.bundleVersion), catalogue.minAppVersion,
  String(publishedAtMs), bundlePath, bundleHash].join('\n');
const index = {
  schemaVersion: catalogue.schemaVersion,
  repositoryId: catalogue.repositoryId,
  name: catalogue.name,
  enabled: catalogue.enabled !== false,
  publishedAtMs,
  publicKeyJwk,
  bundle: {
    version: catalogue.bundleVersion,
    minAppVersion: catalogue.minAppVersion,
    packageUrl: `${releaseBase}/${bundleTag}/${encodeURIComponent(path.basename(catalogue.bundleFile))}`,
    packagePath: bundlePath,
    sha256: bundleHash,
    signature: sign(bundleMessage),
  },
  modules,
};
if (Object.keys(defaultModules).length > 0) {
  index.defaultModules = defaultModules;
  const defaultsMessage = [index.repositoryId, String(index.publishedAtMs),
    defaultModules.video ?? '', defaultModules.image ?? '', defaultModules.music ?? ''].join('\n');
  index.defaultModulesSignature = sign(defaultsMessage);
}
if (metadataProviders) {
  if (index.schemaVersion !== 1 || !/^[A-Za-z0-9._-]{1,128}$/.test(index.repositoryId) ||
    !Number.isSafeInteger(index.publishedAtMs) || index.publishedAtMs <= 0) {
    throw new Error('metadataProviders need schemaVersion 1, a valid repositoryId and publishedAtMs');
  }
  // Bound to the same publishedAtMs that is written into this index.
  index.metadataProviders = metadataProviders.map((provider) => ({
    ...provider,
    signature: sign(metadataProviderMessage(index, provider)),
  }));
}
if (existingIndex) {
  if (Number(catalogue.bundleVersion) < Number(existingIndex.bundle.version)) {
    throw new Error(`Bundle version downgrade rejected: ${existingIndex.bundle.version} -> ${catalogue.bundleVersion}`);
  }
  const previousById = new Map(existingIndex.modules.map((module) => [module.moduleId, module]));
  for (const module of modules) {
    const previous = previousById.get(module.moduleId);
    if (previous && compareVersions(module.version, previous.version) < 0) {
      throw new Error(`Module version downgrade rejected for ${module.moduleId}: ${previous.version} -> ${module.version}`);
    }
  }
}
const indexMessage = [String(index.schemaVersion), index.repositoryId, index.name,
  String(index.enabled), String(index.publishedAtMs), index.bundle.signature,
  ...index.modules.map((module) => module.signature)].join('\n');
index.signature = sign(indexMessage);
fs.writeFileSync(path.join(root, 'repository.json'), `${JSON.stringify(index, null, 2)}\n`);
fs.writeFileSync(path.join(root, 'SHA256SUMS'), [
  `${bundleHash}  ${catalogue.bundleFile}`,
  ...modules.map((module, i) => `${module.sha256}  ${catalogue.modules[i].file}`),
].join('\n') + '\n');
console.log(`Validated and signed ${modules.length} modules for Bundle ${catalogue.bundleVersion}`);
