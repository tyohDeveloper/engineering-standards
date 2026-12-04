// A synchronous XMLHttpRequest blocks the page.
export function fetchNow(url: string): string {
  const request = new XMLHttpRequest();
  request.open("GET", url, false);
  request.send();
  return request.responseText;
}
