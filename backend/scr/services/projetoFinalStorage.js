const { S3Client, PutObjectCommand, GetObjectCommand, DeleteObjectCommand } = require('@aws-sdk/client-s3');
const { getSignedUrl } = require('@aws-sdk/s3-request-presigner');
const { randomUUID } = require('node:crypto');
const { httpError } = require('./projetoFinalAuth');
const types = { 'image/jpeg': 'jpg', 'image/png': 'png', 'image/webp': 'webp', 'image/gif': 'gif' };
function configured() { return Boolean(process.env.AWS_S3_BUCKET && (process.env.AWS_S3_ENABLED || '').toLowerCase() === 'true'); }
function client() {
  if (!configured()) throw httpError(503, 'Armazenamento S3 ainda nao configurado.');
  const endpoint = process.env.AWS_S3_ENDPOINT;
  return new S3Client({ region: process.env.AWS_REGION || 'us-east-1', ...(endpoint ? { endpoint, forcePathStyle: true } : {}), requestChecksumCalculation: 'WHEN_REQUIRED', responseChecksumValidation: 'WHEN_REQUIRED' });
}
function ownKey(u, key) { return typeof key === 'string' && new RegExp('^usuarios/' + Number(u.id) + '/[a-f0-9-]+\\.(jpg|png|webp|gif)$', 'i').test(key); }
function verifiedType(b) {
  if (b.length >= 3 && b[0] === 255 && b[1] === 216 && b[2] === 255) return 'image/jpeg';
  if (b.length >= 8 && b.subarray(0,8).equals(Buffer.from([137,80,78,71,13,10,26,10]))) return 'image/png';
  if (b.length >= 12 && b.toString('ascii',0,4) === 'RIFF' && b.toString('ascii',8,12) === 'WEBP') return 'image/webp';
  if (['GIF87a','GIF89a'].includes(b.toString('ascii',0,6))) return 'image/gif';
  return null;
}
async function url(u) {
  if (!configured() || !ownKey(u, u.foto)) return null;
  const seconds = Math.max(60, Math.min(86400, Number(process.env.AWS_S3_URL_EXPIRES_IN) || 3600));
  return getSignedUrl(client(), new GetObjectCommand({ Bucket: process.env.AWS_S3_BUCKET, Key: u.foto }), { expiresIn: seconds });
}
async function removeObject(s3, u, key) {
  if (ownKey(u, key)) await s3.send(new DeleteObjectCommand({ Bucket: process.env.AWS_S3_BUCKET, Key: key }));
}
async function upload(u, file) {
  if (!file) throw httpError(400, 'Envie o arquivo no campo foto');
  const mime = verifiedType(file.buffer);
  if (!mime || mime !== file.mimetype) throw httpError(415, 'Formato de imagem invalido');
  const s3 = client(), old = u.foto, key = `usuarios/${u.id}/${randomUUID()}.${types[mime]}`;
  await s3.send(new PutObjectCommand({ Bucket: process.env.AWS_S3_BUCKET, Key: key, Body: file.buffer, ContentType: mime }));
  try { await u.update({ foto: key }); }
  catch (e) { await removeObject(s3, u, key).catch(() => {}); throw e; }
  await removeObject(s3, u, old).catch(e => console.warn('Nao foi possivel remover a foto antiga:', e.name));
  return url(u);
}
async function remove(u) {
  const s3 = client(), old = u.foto;
  await u.update({ foto: null });
  await removeObject(s3, u, old).catch(e => console.warn('Nao foi possivel remover a foto antiga:', e.name));
}
module.exports = { configured, types, url, upload, remove };
