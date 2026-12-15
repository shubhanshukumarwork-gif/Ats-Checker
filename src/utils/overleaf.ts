/**
 * Opens a LaTeX source snippet in a new Overleaf project using Overleaf's official POST /docs endpoint.
 * Note: Must be invoked synchronously inside a user click handler so popup blockers allow the new tab.
 */
export function openInOverleaf(latexSource: string, projectTitle: string): void {
  const form = document.createElement('form');
  form.method = 'POST';
  form.action = 'https://www.overleaf.com/docs';
  form.target = '_blank';
  form.rel = 'noopener noreferrer';
  form.style.display = 'none';

  const snipInput = document.createElement('input');
  snipInput.type = 'hidden';
  snipInput.name = 'encoded_snip';
  snipInput.value = encodeURIComponent(latexSource);
  form.appendChild(snipInput);

  const nameInput = document.createElement('input');
  nameInput.type = 'hidden';
  nameInput.name = 'snip_name';
  nameInput.value = projectTitle;
  form.appendChild(nameInput);

  document.body.appendChild(form);
  form.submit();
  form.remove();
}
