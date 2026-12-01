import { post } from './http.js';

export const permissoesApi = {
  listarCategorias: () => post('/categoriaNivelAcesso/categoriaNivelAcessoList', {}),
  criarCategoria: (descricao) => post('/categoriaNivelAcesso/categoriaNivelAcessoNew', { descricao }),
  excluirCategoria: (id) => post('/categoriaNivelAcesso/categoriaNivelAcessoDelete', { id }),
  listarConfiguracoes: () => post('/configNivelAcesso/configNivelAcessoList', {}),
  criarConfiguracao: (descricao, categoriaId) => post('/configNivelAcesso/configNivelAcessoNew', { descricao, categoriaId, status: true }),
  alterarStatus: (id, status) => post('/configNivelAcesso/configNivelAcessoStatus', { id, status }),
  excluirConfiguracao: (id) => post('/configNivelAcesso/configNivelAcessoDelete', { id }),
  listarFuncoes: () => post('/funcao/funcaoList', {}),
  criarFuncao: (nome) => post('/funcao/funcaoNew', { nome }),
};
