const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
const usuarioRepository = require('../repositories/usuarioRepository');

async function login(req, res, next) {
  try {
    const { matricula, pin } = req.body;
    if (!matricula || !pin) {
      return res.status(400).json({ error: 'matricula e pin são obrigatórios' });
    }

    const usuario = await usuarioRepository.findByMatricula(matricula);
    if (!usuario) {
      return res.status(401).json({ error: 'Credenciais inválidas' });
    }

    const valid = await bcrypt.compare(String(pin), usuario.pin_hash);
    if (!valid) {
      return res.status(401).json({ error: 'Credenciais inválidas' });
    }

    const token = jwt.sign(
      { id: usuario.id, matricula: usuario.matricula, perfil: usuario.perfil, nome: usuario.nome },
      process.env.JWT_SECRET,
      { expiresIn: process.env.JWT_EXPIRES_IN || '8h' }
    );

    res.json({
      token,
      usuario: {
        id: usuario.id,
        nome: usuario.nome,
        matricula: usuario.matricula,
        perfil: usuario.perfil,
        pontos: usuario.pontos,
      },
    });
  } catch (err) {
    next(err);
  }
}

module.exports = { login };
