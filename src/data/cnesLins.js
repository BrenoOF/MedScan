import rawCsv from '../../docs/CNES _ EXTRATO DAS INSTALAÇÕES FÍSICAS 2.csv?raw';

const headers = [
  'dt_comp', 'uf_sigla', 'municipio_codigo', 'municipio_nome', 'cnes',
  'nome_fantasia', 'tipo_estabelecimento', 'tipo_novo_estabelecimento',
  'natureza_juridica_tipo', 'natureza_juridica', 'gestao', 'convenio_sus',
  'instalacao_codigo', 'instalacao_nome', 'instalacao_tipo', 'qt_instalacao',
  'qt_instalacao_leitos', 'status_estabelecimento', 'location',
];

function parseCsvLine(line) {
  const values = [];
  let value = '';
  let quoted = false;
  for (let index = 0; index < line.length; index += 1) {
    const character = line[index];
    if (character === '"') {
      if (quoted && line[index + 1] === '"') {
        value += '"';
        index += 1;
      } else quoted = !quoted;
    } else if (character === ',' && !quoted) {
      values.push(value);
      value = '';
    } else value += character;
  }
  values.push(value);
  return values;
}

function parseLocation(value) {
  const match = String(value || '').match(/POINT\s*\(\s*(-?\d+(?:\.\d+)?)\s+(-?\d+(?:\.\d+)?)\s*\)/i);
  if (!match) return null;
  return { longitude: Number(match[1]), latitude: Number(match[2]) };
}

export function parseInstalacoesLins(csv = rawCsv) {
  const lines = csv.split(/\r?\n/).filter(Boolean);
  return lines.slice(1).map((line) => {
    const values = parseCsvLine(line);
    return Object.fromEntries(headers.map((header, index) => [header, values[index] || '']));
  }).filter((item) => item.municipio_nome.trim().toUpperCase() === 'LINS'
    && item.uf_sigla.trim().toUpperCase() === 'SP'
    && item.status_estabelecimento.trim().toUpperCase() === 'ATIVO')
    .map((item) => ({ ...item, coordinates: parseLocation(item.location) }))
    .filter((item) => item.cnes && item.coordinates);
}

export function carregarInstalacoesLins() {
  return parseInstalacoesLins(rawCsv);
}

export function consolidarUbsLins(rows = carregarInstalacoesLins()) {
  const grouped = new Map();
  rows.forEach((row) => {
    const current = grouped.get(row.cnes) || {
      cnes: row.cnes,
      nome: row.nome_fantasia,
      cidade: row.municipio_nome,
      uf: row.uf_sigla,
      tipoEstabelecimento: row.tipo_estabelecimento,
      tipoNovoEstabelecimento: row.tipo_novo_estabelecimento,
      status: row.status_estabelecimento,
      latitude: row.coordinates.latitude,
      longitude: row.coordinates.longitude,
      instalacoes: [],
    };
    if (!current.instalacoes.some((item) => item.codigo === row.instalacao_codigo)) {
      current.instalacoes.push({
        codigo: row.instalacao_codigo,
        nome: row.instalacao_nome,
        tipo: row.instalacao_tipo,
        quantidade: Number(row.qt_instalacao) || 0,
        leitos: Number(row.qt_instalacao_leitos) || 0,
      });
    }
    grouped.set(row.cnes, current);
  });
  return [...grouped.values()].filter((item) => /UNIDADE BASICA|CENTRO DE SAUDE/i.test(
    `${item.tipoEstabelecimento} ${item.tipoNovoEstabelecimento}`,
  ));
}
