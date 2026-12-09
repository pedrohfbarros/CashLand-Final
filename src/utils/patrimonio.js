export function hojePatrimonio(agora = new Date()) {
    const partes = new Intl.DateTimeFormat('en-CA', {
        timeZone: 'America/Sao_Paulo', year: 'numeric', month: '2-digit', day: '2-digit'
    }).formatToParts(agora);
    const obter = tipo => partes.find(p => p.type === tipo).value;
    return `${obter('year')}-${obter('month')}-${obter('day')}`;
}

export function apresentarPatrimonio(registro) {
    // NUMERIC(12,2): cada valor cabe com folga em centavos inteiros seguros.
    const a = Math.round(Number(registro.valor_aquisicao) * 100);
    const b = Math.round(Number(registro.valor_atual) * 100);
    const diferenca = b - a;
    // Arredondamento percentual em centésimos, sem erro de ponto flutuante no cálculo.
    const percentual = a === 0 ? null : Math.sign(diferenca) *
        Number((BigInt(Math.abs(diferenca)) * 10000n * 2n + BigInt(a)) / (2n * BigInt(a))) / 100;
    return { ...registro, valor_aquisicao: a / 100, valor_atual: b / 100,
        variacao: diferenca / 100, variacao_percentual: percentual === 0 ? 0 : percentual };
}
