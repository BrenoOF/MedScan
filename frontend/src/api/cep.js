export async function buscarEnderecoPorCep(cep) {
  const normalized = String(cep || '').replace(/\D/g, '');
  if (!/^\d{8}$/.test(normalized)) {
    throw new Error('Informe um CEP com 8 dígitos.');
  }

  const response = await fetch(`https://viacep.com.br/ws/${normalized}/json/`, {
    headers: { Accept: 'application/json' },
  });
  if (!response.ok) throw new Error('Não foi possível consultar o CEP.');

  const data = await response.json();
  if (data?.erro) throw new Error('CEP não encontrado.');

  return {
    cep: data.cep || normalized,
    logradouro: data.logradouro || '',
    bairro: data.bairro || '',
    cidade: data.localidade || '',
    uf: data.uf || '',
  };
}
