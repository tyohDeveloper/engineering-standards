// An asynchronous XMLHttpRequest does not block.
export function start(url: string, done: (text: string) => void): void {
  const request = new XMLHttpRequest();
  request.open("GET", url, true);
  request.onload = () => done(request.responseText);
  request.send();
}
