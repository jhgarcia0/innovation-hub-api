const marketplaceRepository = require('../repositories/marketplaceRepository');

async function listarBeneficios(req, res, next) {
  try {
    const beneficios = await marketplaceRepository.findBeneficios();
    res.json(beneficios);
  } catch (err) {
    next(err);
  }
}

async function criarBeneficio(req, res, next) {
  try {
    const { nome, descricao, custo_pontos, estoque } = req.body;
    if (!nome || !custo_pontos) {
      return res.status(400).json({ error: 'nome e custo_pontos são obrigatórios' });
    }
    if (custo_pontos <= 0) {
      return res.status(400).json({ error: 'custo_pontos deve ser maior que zero' });
    }
    const beneficio = await marketplaceRepository.createBeneficio({ nome, descricao, custo_pontos, estoque });
    res.status(201).json(beneficio);
  } catch (err) {
    next(err);
  }
}

async function atualizarBeneficio(req, res, next) {
  try {
    const { nome, descricao, custo_pontos, estoque, ativo } = req.body;
    const beneficio = await marketplaceRepository.updateBeneficio(req.params.id, {
      nome, descricao, custo_pontos, estoque, ativo,
    });
    if (!beneficio) return res.status(404).json({ error: 'Benefício não encontrado' });
    res.json(beneficio);
  } catch (err) {
    next(err);
  }
}

async function resgatar(req, res, next) {
  try {
    const resgate = await marketplaceRepository.resgatar(req.usuario.id, req.params.id);
    res.status(201).json(resgate);
  } catch (err) {
    next(err);
  }
}

async function meusResgates(req, res, next) {
  try {
    const resgates = await marketplaceRepository.findResgatesByUsuario(req.usuario.id);
    res.json(resgates);
  } catch (err) {
    next(err);
  }
}

module.exports = { listarBeneficios, criarBeneficio, atualizarBeneficio, resgatar, meusResgates };
