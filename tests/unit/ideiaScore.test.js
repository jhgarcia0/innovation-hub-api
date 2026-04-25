// Função pura extraída da lógica de negócio — sem dependências externas
function calcularScoreHibrido(ai_score, social_score) {
  return ai_score * 0.7 + social_score * 0.3;
}

describe('Score Híbrido de Ideia', () => {
  test('score máximo quando ambos são 100', () => {
    expect(calcularScoreHibrido(100, 100)).toBe(100);
  });

  test('pondera 70% do ai_score quando social_score é zero', () => {
    expect(calcularScoreHibrido(100, 0)).toBe(70);
  });

  test('pondera 30% do social_score quando ai_score é zero', () => {
    expect(calcularScoreHibrido(0, 100)).toBe(30);
  });

  test('score zerado quando ambos são zero', () => {
    expect(calcularScoreHibrido(0, 0)).toBe(0);
  });

  test('score intermediário — ai=80, social=60 → 74', () => {
    expect(calcularScoreHibrido(80, 60)).toBeCloseTo(74, 5);
  });

  test('score intermediário — ai=50, social=50 → 50', () => {
    expect(calcularScoreHibrido(50, 50)).toBeCloseTo(50, 5);
  });

  test('resultado nunca excede 100 com entradas válidas', () => {
    expect(calcularScoreHibrido(100, 100)).toBeLessThanOrEqual(100);
  });

  test('resultado nunca é negativo com entradas válidas', () => {
    expect(calcularScoreHibrido(0, 0)).toBeGreaterThanOrEqual(0);
  });

  test('ai_score tem maior peso que social_score', () => {
    const scoreAiAlto = calcularScoreHibrido(90, 10);
    const scoreSocialAlto = calcularScoreHibrido(10, 90);
    expect(scoreAiAlto).toBeGreaterThan(scoreSocialAlto);
  });
});
