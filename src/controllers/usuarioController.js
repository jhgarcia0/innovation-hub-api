const bcrypt = require('bcrypt');
const usuarioRepository = require('../repositories/usuarioRepository');

async function listar(req, res, next) {
  try {
    const usuarios = await usuarioRepository.findAll({ setor: req.query.setor });
    res.json(usuarios);
  } catch (err) {
    next(err);
  }
}

async function buscar(req, res, next) {
  try {
    const usuario = await usuarioRepository.findById(req.params.id);
    if (!usuario) return res.status(404).json({ error: 'Usuário não encontrado' });
    res.json(usuario);
  } catch (err) {
    next(err);
  }
}

async function criar(req, res, next) {
  try {
    const { matricula, nome, email, pin, setor, perfil } = req.body;
    if (!matricula || !nome || !email || !pin) {
      return res.status(400).json({ error: 'matricula, nome, email e pin são obrigatórios' });
    }
    const pin_hash = await bcrypt.hash(String(pin), 10);
    const usuario = await usuarioRepository.create({ matricula, nome, email, pin_hash, setor, perfil });
    res.status(201).json(usuario);
  } catch (err) {
    if (err.code === '23505') {
      return res.status(409).json({ error: 'Matrícula ou email já cadastrado' });
    }
    next(err);
  }
}

async function atualizar(req, res, next) {
  try {
    const { nome, email, setor } = req.body;
    const usuario = await usuarioRepository.update(req.params.id, { nome, email, setor });
    if (!usuario) return res.status(404).json({ error: 'Usuário não encontrado' });
    res.json(usuario);
  } catch (err) {
    if (err.code === '23505') {
      return res.status(409).json({ error: 'Email já cadastrado por outro usuário' });
    }
    next(err);
  }
}

async function remover(req, res, next) {
  try {
    const ok = await usuarioRepository.remove(req.params.id);
    if (!ok) return res.status(404).json({ error: 'Usuário não encontrado' });
    res.status(204).send();
  } catch (err) {
    next(err);
  }
}

module.exports = { listar, buscar, criar, atualizar, remover };
