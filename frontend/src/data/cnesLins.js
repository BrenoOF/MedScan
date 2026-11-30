import rawCsv from '../../docs/CNES _ EXTRATO DAS INSTALAÇÕES FÍSICAS 2.csv?raw';
import { parseInstalacoesLins, consolidarUbsLins as consolidar } from './cnesParser.js';

export function carregarInstalacoesLins() {
  return parseInstalacoesLins(rawCsv);
}

export function consolidarUbsLins(rows = carregarInstalacoesLins()) {
  return consolidar(rows);
}
