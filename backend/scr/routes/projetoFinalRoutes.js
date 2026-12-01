const express = require('express');
const multer = require('multer');
const auth = require('../services/projetoFinalAuth');
const storage = require('../services/projetoFinalStorage');
const authController = require('../controllers/authController');
const router = express.Router();
router.use(express.json({ limit: '64kb' }));
const handle = fn => (req, res, next) => Promise.resolve().then(() => fn(req, res)).catch(next);
const upload = multer({ storage: multer.memoryStorage(), limits: { fileSize: 5 * 1024 * 1024, files: 1, fields: 0, parts: 2 }, fileFilter: (req, file, cb) => storage.types[file.mimetype] ? cb(null, true) : cb(auth.httpError(415, 'Formato invalido')) });
router.post('/auth/login', authController.login);
router.post('/auth/google', handle(async (req, res) => res.json({ data: await auth.googleLogin(req.body?.credential) })));
router.post('/auth/google/vincular', auth.authenticate, handle(async (req, res) => res.json({ data: await auth.linkGoogle(req.conta, req.body?.credential) })));
router.get('/perfil', auth.authenticate, handle(async (req, res) => {
  res.json({ data: { ...auth.publicUser(req.conta), fotoUrl: await storage.url(req.conta), s3Configurado: storage.configured() } });
}));
router.put('/perfil/foto', auth.authenticate, upload.single('foto'), handle(async (req, res) => res.json({ data: { fotoUrl: await storage.upload(req.conta, req.file) } })));
router.delete('/perfil/foto', auth.authenticate, handle(async (req, res) => { await storage.remove(req.conta); res.json({ data: { fotoUrl: null } }); }));
router.use((err, req, res, next) => {
  if (res.headersSent) return next(err);
  if (err.code === 'LIMIT_FILE_SIZE') return res.status(413).json({ error: 'Maximo 5 MB' });
  if (err instanceof multer.MulterError) return res.status(400).json({ error: 'Arquivo ou formulario invalido' });
  if (err.status && err.status >= 400 && err.status < 500) return res.status(err.status).json({ error: err.message });
  if (err.status === 503) return res.status(503).json({ error: err.message });
  console.error('Projeto final:', err.name, err.code || '');
  return res.status(500).json({ error: 'Erro interno. Verifique o terminal e a configuracao do banco/S3.' });
});
module.exports = router;
