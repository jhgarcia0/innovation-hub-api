const ideiaRepository = require('../repositories/ideiaRepository');
const validacaoRepository = require('../repositories/validacaoRepository');
const comentarioRepository = require('../repositories/comentarioRepository');
const usuarioRepository = require('../repositories/usuarioRepository');

// Pontos concedidos ao autor conforme mudança de status
const PONTOS_STATUS = {
  em_analise: 20,
  em_implantacao: 50,
  conhecimento_org: 100,
};

async function listar(req, res, next) {
  try {
    const { setor, status, ordem } = req.query;
    const ideias = await ideiaRepository.findAll({ setor, status, ordem });
    res.json(ideias);
  } catch (err) {
    next(err);
  }
}

async function buscar(req, res, next) {
  try {
    const ideia = await ideiaRepository.findById(req.params.id);
    if (!ideia) return res.status(404).json({ error: 'Ideia não encontrada' });
    res.json(ideia);
  } catch (err) {
    next(err);
  }
}

async function criar(req, res, next) {
  try {
    const { titulo, resumo, beneficios, complexidade, setor } = req.body;
    if (!titulo || !resumo || !complexidade) {
      return res.status(400).json({ error: 'titulo, resumo e complexidade são obrigatórios' });
    }
    const validos = ['baixa', 'media', 'alta'];
    if (!validos.includes(complexidade)) {
      return res.status(400).json({ error: `complexidade deve ser: ${validos.join(', ')}` });
    }

    const ideia = await ideiaRepository.create({
      titulo, resumo, beneficios, complexidade, setor,
      autor_id: req.usuario.id,
    });

    // +10 pontos ao publicar
    await usuarioRepository.addPontos(req.usuario.id, 10, 'publicacao_ideia', ideia.id);

    res.status(201).json(ideia);
  } catch (err) {
    next(err);
  }
}

async function atualizarStatus(req, res, next) {
  try {
    const { status, justificativa } = req.body;
    const statusValidos = ['em_analise', 'em_implantacao', 'conhecimento_org', 'rejeitada'];

    if (!status || !statusValidos.includes(status)) {
      return res.status(400).json({ error: `status deve ser um de: ${statusValidos.join(', ')}` });
    }
    if (status === 'rejeitada' && !justificativa) {
      return res.status(400).json({ error: 'justificativa é obrigatória ao rejeitar uma ideia' });
    }

    const ideia = await ideiaRepository.findByIdRaw(req.params.id);
    if (!ideia) return res.status(404).json({ error: 'Ideia não encontrada' });

    const atualizada = await ideiaRepository.updateStatus(ideia.id, status, justificativa || null);

    if (PONTOS_STATUS[status]) {
      await usuarioRepository.addPontos(
        ideia.autor_id,
        PONTOS_STATUS[status],
        `avanco_status_${status}`,
        ideia.id
      );
    }

    res.json(atualizada);
  } catch (err) {
    next(err);
  }
}

async function validar(req, res, next) {
  try {
    const ideia = await ideiaRepository.findByIdRaw(req.params.id);
    if (!ideia) return res.status(404).json({ error: 'Ideia não encontrada' });

    if (ideia.autor_id === req.usuario.id) {
      return res.status(422).json({ error: 'O autor não pode validar a própria ideia' });
    }

    const jaValidou = await validacaoRepository.exists(ideia.id, req.usuario.id);
    if (jaValidou) {
      return res.status(409).json({ error: 'Você já validou esta ideia' });
    }

    const validacao = await validacaoRepository.create(ideia.id, req.usuario.id);

    // Atualiza social_score: cada validação vale 5 pontos, cap 100
    const total = await validacaoRepository.countByIdeia(ideia.id);
    const novoSocialScore = Math.min(100, total * 5);
    await ideiaRepository.updateScores(ideia.id, ideia.ai_score, novoSocialScore);

    // +2 pontos para quem validou
    await usuarioRepository.addPontos(req.usuario.id, 2, 'validacao_ideia', ideia.id);

    res.status(201).json(validacao);
  } catch (err) {
    next(err);
  }
}

async function listarValidacoes(req, res, next) {
  try {
    const ideia = await ideiaRepository.findByIdRaw(req.params.id);
    if (!ideia) return res.status(404).json({ error: 'Ideia não encontrada' });
    const validacoes = await validacaoRepository.findByIdeia(ideia.id);
    res.json(validacoes);
  } catch (err) {
    next(err);
  }
}

async function listarComentarios(req, res, next) {
  try {
    const ideia = await ideiaRepository.findByIdRaw(req.params.id);
    if (!ideia) return res.status(404).json({ error: 'Ideia não encontrada' });
    const comentarios = await comentarioRepository.findByIdeia(ideia.id);
    res.json(comentarios);
  } catch (err) {
    next(err);
  }
}

async function criarComentario(req, res, next) {
  try {
    const { conteudo } = req.body;
    if (!conteudo || !conteudo.trim()) {
      return res.status(400).json({ error: 'conteudo é obrigatório' });
    }
    const ideia = await ideiaRepository.findByIdRaw(req.params.id);
    if (!ideia) return res.status(404).json({ error: 'Ideia não encontrada' });

    const comentario = await comentarioRepository.create(ideia.id, req.usuario.id, conteudo.trim());
    res.status(201).json(comentario);
  } catch (err) {
    next(err);
  }
}

async function removerComentario(req, res, next) {
  try {
    const comentario = await comentarioRepository.findById(req.params.comentarioId);
    if (!comentario) return res.status(404).json({ error: 'Comentário não encontrado' });

    if (comentario.usuario_id !== req.usuario.id && req.usuario.perfil !== 'admin') {
      return res.status(403).json({ error: 'Você não tem permissão para remover este comentário' });
    }

    await comentarioRepository.remove(comentario.id);
    res.status(204).send();
  } catch (err) {
    next(err);
  }
}

module.exports = {
  listar,
  buscar,
  criar,
  atualizarStatus,
  validar,
  listarValidacoes,
  listarComentarios,
  criarComentario,
  removerComentario,
};
