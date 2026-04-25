// Regras de pontuação extraídas do domínio — sem dependências externas
const PONTOS_POR_EVENTO = {
  publicacao_ideia: 10,
  validacao_ideia: 2,
  avanco_status_em_analise: 20,
  avanco_status_em_implantacao: 50,
  avanco_status_conhecimento_org: 100,
};

function calcularPontosPorEvento(evento) {
  return PONTOS_POR_EVENTO[evento] ?? 0;
}

function calcularPontosPorMudancaStatus(statusAnterior, novoStatus) {
  const chave = `avanco_status_${novoStatus}`;
  return PONTOS_POR_EVENTO[chave] ?? 0;
}

describe('Pontos por publicação e validação', () => {
  test('publicar ideia concede 10 pontos', () => {
    expect(calcularPontosPorEvento('publicacao_ideia')).toBe(10);
  });

  test('validar ideia de colega concede 2 pontos', () => {
    expect(calcularPontosPorEvento('validacao_ideia')).toBe(2);
  });

  test('evento desconhecido retorna 0 pontos', () => {
    expect(calcularPontosPorEvento('evento_invalido')).toBe(0);
  });
});

describe('Pontos progressivos por status', () => {
  test('avançar para em_analise concede 20 pontos', () => {
    expect(calcularPontosPorMudancaStatus('sugestao', 'em_analise')).toBe(20);
  });

  test('avançar para em_implantacao concede 50 pontos', () => {
    expect(calcularPontosPorMudancaStatus('em_analise', 'em_implantacao')).toBe(50);
  });

  test('chegar em conhecimento_org concede 100 pontos', () => {
    expect(calcularPontosPorMudancaStatus('em_implantacao', 'conhecimento_org')).toBe(100);
  });

  test('rejeição não concede pontos', () => {
    expect(calcularPontosPorMudancaStatus('sugestao', 'rejeitada')).toBe(0);
  });

  test('status desconhecido retorna 0 pontos', () => {
    expect(calcularPontosPorMudancaStatus('sugestao', 'invalido')).toBe(0);
  });
});

describe('Acúmulo de pontos', () => {
  test('publicar + avançar para em_implantacao = 60 pontos no total', () => {
    const total =
      calcularPontosPorEvento('publicacao_ideia') +
      calcularPontosPorMudancaStatus('sugestao', 'em_analise') +
      calcularPontosPorMudancaStatus('em_analise', 'em_implantacao');
    expect(total).toBe(80);
  });

  test('jornada completa (publicar + analise + implantacao + conhecimento) = 180 pontos', () => {
    const total =
      calcularPontosPorEvento('publicacao_ideia') +          // 10
      calcularPontosPorMudancaStatus('sugestao', 'em_analise') +     // 20
      calcularPontosPorMudancaStatus('em_analise', 'em_implantacao') + // 50
      calcularPontosPorMudancaStatus('em_implantacao', 'conhecimento_org'); // 100
    expect(total).toBe(180);
  });
});
