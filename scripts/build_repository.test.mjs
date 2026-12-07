import test from 'node:test';
import assert from 'node:assert/strict';
import crypto from 'node:crypto';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { execFileSync, spawnSync } from 'node:child_process';

const script = path.resolve(import.meta.dirname, 'build_repository.mjs');

function workspace(compatibility) {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'build-repo-'));
  fs.mkdirSync(path.join(dir, 'scripts'));
  fs.mkdirSync(path.join(dir, 'modules'));
  fs.mkdirSync(path.join(dir, 'bundles'));
  fs.copyFileSync(script, path.join(dir, 'scripts', 'build_repository.mjs'));
  const staging = fs.mkdtempSync(path.join(os.tmpdir(), 'build-repo-src-'));
  fs.writeFileSync(path.join(staging, 'module.json'), JSON.stringify({
    id: 'demo', moduleVersion: '1.0.0', contentType: 'video',
  }));
  fs.writeFileSync(path.join(staging, 'index.js'), '// demo');
  const zip = path.join(dir, 'modules', 'Demo-1.0.0.zip');
  execFileSync('zip', ['-q', '-X', zip, 'module.json', 'index.js'], { cwd: staging });
  fs.writeFileSync(path.join(dir, 'bundles', 'Bundle-1.zip'), 'bundle');
  const entry = { file: 'modules/Demo-1.0.0.zip', changelog: ['demo'] };
  if (compatibility !== undefined) entry.compatibility = compatibility;
  fs.writeFileSync(path.join(dir, 'catalogue.json'), JSON.stringify({
    schemaVersion: 1, repositoryId: 'demo-repo', name: 'Demo', enabled: true,
    bundleVersion: 1, bundleFile: 'bundles/Bundle-1.zip', minAppVersion: '9.0.0',
    modules: [entry],
  }));
  return dir;
}

function build(dir, jwk) {
  return spawnSync('node', [path.join(dir, 'scripts', 'build_repository.mjs')], {
    encoding: 'utf8',
    env: { ...process.env, MODULE_REPOSITORY_SIGNING_JWK: JSON.stringify(jwk), PUBLISHED_AT_MS: '1700000000000' },
  });
}

const { privateKey, publicKey } = crypto.generateKeyPairSync('ec', { namedCurve: 'P-256' });
const privateJwk = privateKey.export({ format: 'jwk' });

function verify(message, signature) {
  return crypto.verify('sha256', Buffer.from(message, 'utf8'),
    { key: publicKey, dsaEncoding: 'ieee-p1363' }, Buffer.from(signature, 'base64'));
}

test('publishes only the public half of the signing key', () => {
  const dir = workspace();
  const run = build(dir, privateJwk);
  assert.equal(run.status, 0, run.stderr);
  const index = JSON.parse(fs.readFileSync(path.join(dir, 'repository.json'), 'utf8'));
  assert.deepEqual(Object.keys(index.publicKeyJwk).sort(), ['crv', 'kty', 'x', 'y']);
  assert.equal(index.publicKeyJwk.x, privateJwk.x);
  assert.equal(index.publicKeyJwk.y, privateJwk.y);
  assert.ok(!JSON.stringify(index).includes(privateJwk.d));
  assert.deepEqual(crypto.createPublicKey({ key: index.publicKeyJwk, format: 'jwk' }).export({ format: 'jwk' }),
    publicKey.export({ format: 'jwk' }));
});

test('signed message formats are unchanged by the additive fields', () => {
  const dir = workspace({ anigo: 1 });
  assert.equal(build(dir, privateJwk).status, 0);
  const index = JSON.parse(fs.readFileSync(path.join(dir, 'repository.json'), 'utf8'));
  const [module] = index.modules;
  assert.ok(verify([module.moduleId, module.version, '', '', '', module.contentType, index.bundle.minAppVersion,
    String(index.publishedAtMs), module.packagePath, module.sha256].join('\n'), module.signature));
  assert.ok(verify(['bundle', String(index.bundle.version), index.bundle.minAppVersion,
    String(index.publishedAtMs), index.bundle.packagePath, index.bundle.sha256].join('\n'), index.bundle.signature));
  assert.ok(verify([String(index.schemaVersion), index.repositoryId, index.name, String(index.enabled),
    String(index.publishedAtMs), index.bundle.signature, module.signature].join('\n'), index.signature));
});

test('passes compatibility through only when the catalogue sets it', () => {
  const withIt = workspace({ anigo: 1 });
  assert.equal(build(withIt, privateJwk).status, 0);
  assert.deepEqual(JSON.parse(fs.readFileSync(path.join(withIt, 'repository.json'), 'utf8')).modules[0].compatibility, { anigo: 1 });
  const without = workspace();
  assert.equal(build(without, privateJwk).status, 0);
  assert.ok(!('compatibility' in JSON.parse(fs.readFileSync(path.join(without, 'repository.json'), 'utf8')).modules[0]));
});

test('rejects malformed compatibility metadata', () => {
  for (const bad of [[], 'anigo', { anigo: 'one' }, { anigo: -1 }, { anigo: 1.5 }]) {
    const run = build(workspace(bad), privateJwk);
    assert.notEqual(run.status, 0);
    assert.match(run.stderr, /compatibility/);
  }
});

test('adds the manifest name as an optional unsigned name field', () => {
  const dir = workspace({ anigo: 1 });
  const manifest = path.join(dir, 'm', 'module.json');
  fs.mkdirSync(path.dirname(manifest));
  fs.writeFileSync(manifest, JSON.stringify({ id: 'demo', name: 'Demo Module', moduleVersion: '1.0.0', contentType: 'video' }));
  const zip = path.join(dir, 'modules', 'Demo-1.0.0.zip');
  fs.rmSync(zip);
  execFileSync('zip', ['-q', '-X', zip, 'module.json'], { cwd: path.dirname(manifest) });
  assert.equal(build(dir, privateJwk).status, 0);
  const index = JSON.parse(fs.readFileSync(path.join(dir, 'repository.json'), 'utf8'));
  const [module] = index.modules;
  assert.equal(module.name, 'Demo Module');
  // Signatures are over the same messages as before, so older clients still verify.
  assert.ok(verify([module.moduleId, module.version, '', '', '', module.contentType, index.bundle.minAppVersion,
    String(index.publishedAtMs), module.packagePath, module.sha256].join('\n'), module.signature));
  assert.ok(verify([String(index.schemaVersion), index.repositoryId, index.name, String(index.enabled),
    String(index.publishedAtMs), index.bundle.signature, module.signature].join('\n'), index.signature));
});

test('omits name when the manifest has none', () => {
  const dir = workspace();
  assert.equal(build(dir, privateJwk).status, 0);
  const [module] = JSON.parse(fs.readFileSync(path.join(dir, 'repository.json'), 'utf8')).modules;
  assert.ok(!('name' in module));
});
