// A computed specifier is not checked; it stays review-checked.
export async function plugin(name: string): Promise<unknown> {
  return import(`./plugins/${name}.js`);
}
