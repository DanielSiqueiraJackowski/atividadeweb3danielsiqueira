const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
const crypto = require('node:crypto');
const { OAuth2Client } = require('google-auth-library');
const Usuario = require('../models/Usuario');
const { Op } = require('sequelize');

function httpError(status, message) { return Object.assign(new Error(message), { status }); }
function publicUser(u) { return { id: u.id, nome: u.nome, email: u.email, perfil: u.perfil, googleVinculado: Boolean(u.googleId) }; }
function session(u) {
  if (!process.env.JWT_SECRET) throw httpError(503, 'JWT_SECRET nao configurado');
  return { token: jwt.sign({ id: u.id, nome: u.nome, perfil: u.perfil }, process.env.JWT_SECRET, { algorithm: 'HS256', expiresIn: process.env.JWT_EXPIRES_IN || '1d' }), usuario: publicUser(u) };
}
async function verifyGoogle(credential) {
  const id = process.env.GOOGLE_CLIENT_ID;
  if (!id || !id.endsWith('.apps.googleusercontent.com')) throw httpError(503, 'Configure GOOGLE_CLIENT_ID no backend/.env');
  if (typeof credential !== 'string' || !credential || credential.length > 16000) throw httpError(400, 'Credencial Google obrigatoria');
  let p;
  try { p = (await new OAuth2Client(id).verifyIdToken({ idToken: credential, audience: id })).getPayload(); }
  catch (_) { throw httpError(401, 'Credencial Google invalida ou expirada'); }
  if (!p || !p.sub || !p.email || p.email_verified !== true) throw httpError(401, 'Conta Google sem email verificado');
  return p;
}
async function googleLogin(credential) {
  const p = await verifyGoogle(credential);
  let u = await Usuario.findOne({ where: { googleId: p.sub } });
  if (u) return session(u);
  const email = p.email.toLowerCase();
  // Never grant access to a pre-existing local account using email alone.
  if (await Usuario.findOne({ where: { email } })) throw httpError(409, 'Email ja cadastrado. Entre com sua senha e vincule o Google em Configuracoes.');
  try {
    u = await Usuario.create({ nome: String(p.name || email).slice(0, 255), email, senha: await bcrypt.hash(crypto.randomBytes(32).toString('hex'), 12), googleId: p.sub, perfil: 'usuario' });
  } catch (e) {
    if (e.name === 'SequelizeUniqueConstraintError') throw httpError(409, 'Conta ja cadastrada. Tente entrar novamente.');
    throw e;
  }
  return session(u);
}
async function linkGoogle(u, credential) {
  const p = await verifyGoogle(credential);
  if (p.email.toLowerCase() !== u.email.toLowerCase()) throw httpError(403, 'Use o mesmo email da conta local.');
  if (u.googleId && u.googleId !== p.sub) throw httpError(409, 'Esta conta ja tem outro Google vinculado.');
  const other = await Usuario.findOne({ where: { googleId: p.sub, id: { [Op.ne]: u.id } } });
  if (other) throw httpError(409, 'Google ja vinculado a outra conta.');
  try { await u.update({ googleId: p.sub }); } catch (e) {
    if (e.name === 'SequelizeUniqueConstraintError') throw httpError(409, 'Google ja vinculado.');
    throw e;
  }
  return publicUser(u);
}
async function authenticate(req, res, next) {
  const m = /^Bearer\s+(\S+)$/i.exec(req.headers.authorization || '');
  if (!m) return res.status(401).json({ error: 'Token nao enviado' });
  let decoded;
  try { decoded = jwt.verify(m[1], process.env.JWT_SECRET, { algorithms: ['HS256'] }); }
  catch (_) { return res.status(401).json({ error: 'Token invalido ou expirado' }); }
  try {
    req.conta = await Usuario.findByPk(decoded.id);
    if (!req.conta) return res.status(401).json({ error: 'Usuario nao encontrado' });
    return next();
  } catch (e) { return next(e); }
}
module.exports = { googleLogin, linkGoogle, authenticate, publicUser, httpError };
