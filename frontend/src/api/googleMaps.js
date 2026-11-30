export async function geocodeAddress(address) {
  const params = new URLSearchParams({
    q: address,
    format: 'jsonv2',
    limit: '1',
    countrycodes: 'br',
    'accept-language': 'pt-BR',
  });
  const response = await fetch(`https://nominatim.openstreetmap.org/search?${params}`, {
    headers: { Accept: 'application/json' },
  });
  if (!response.ok) throw new Error('Não foi possível localizar o CEP.');
  const results = await response.json();
  const location = results?.[0];
  if (!location) throw new Error('CEP não localizado.');
  return { latitude: Number(location.lat), longitude: Number(location.lon) };
}

export function unitAddress(unit) {
  const address = unit?.endereco || unit?.address || {};
  return [
    address.logradouro,
    address.numero,
    address.bairro,
    address.cidade || unit?.cidade,
    address.uf,
    address.cep,
    'Brasil',
  ].filter(Boolean).join(', ');
}

export function distanceKm(origin, destination) {
  const radians = (degrees) => degrees * Math.PI / 180;
  const earthRadiusKm = 6371;
  const latitudeDelta = radians(destination.latitude - origin.latitude);
  const longitudeDelta = radians(destination.longitude - origin.longitude);
  const a = Math.sin(latitudeDelta / 2) ** 2
    + Math.cos(radians(origin.latitude)) * Math.cos(radians(destination.latitude))
    * Math.sin(longitudeDelta / 2) ** 2;
  return earthRadiusKm * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
}
