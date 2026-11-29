const GOOGLE_MAPS_KEY = import.meta.env?.VITE_GOOGLE_MAPS_API_KEY?.trim();
let loader;

function loadGoogleMaps() {
  if (globalThis.google?.maps?.Geocoder) return Promise.resolve(globalThis.google.maps);
  if (!GOOGLE_MAPS_KEY) {
    return Promise.reject(new Error('Configure VITE_GOOGLE_MAPS_API_KEY para buscar UBS próximas.'));
  }
  if (loader) return loader;

  loader = new Promise((resolve, reject) => {
    const callback = `medscanGoogleMapsReady${Date.now()}`;
    globalThis[callback] = () => {
      delete globalThis[callback];
      resolve(globalThis.google.maps);
    };
    const script = document.createElement('script');
    script.src = `https://maps.googleapis.com/maps/api/js?key=${encodeURIComponent(GOOGLE_MAPS_KEY)}&callback=${callback}&loading=async`;
    script.async = true;
    script.onerror = () => {
      delete globalThis[callback];
      loader = undefined;
      reject(new Error('Não foi possível carregar o Google Maps.'));
    };
    document.head.appendChild(script);
  });

  return loader;
}

export async function geocodeAddress(address) {
  const maps = await loadGoogleMaps();
  const response = await new maps.Geocoder().geocode({
    address,
    componentRestrictions: { country: 'BR' },
  });
  const location = response.results?.[0]?.geometry?.location;
  if (!location) throw new Error(`Endereço não localizado: ${address}`);
  return { latitude: location.lat(), longitude: location.lng() };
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
