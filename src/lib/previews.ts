export function previewUrl(url: string) {
  if (!/^\/images\/(books|portfolio)\//.test(url)) return url;
  return url.replace('/images/', '/pratinjau/') + '.webp';
}
