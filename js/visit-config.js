const VISIT_WEB_APP_URL = 'https://script.google.com/macros/s/AKfycbzDyUTVkgLtLiGpVkonYattxYNRWYdFhDUHVCCdc5AWQ5Aggyb_aZjlpOAq2GEwVyNK/exec';
const visitLink = document.getElementById('visit-link');
if (visitLink) {
  const url = new URL(VISIT_WEB_APP_URL);
  const project = new URLSearchParams(location.search).get('proyecto');
  if (project) url.searchParams.set('proyecto', project);
  visitLink.href = url.href;
}
