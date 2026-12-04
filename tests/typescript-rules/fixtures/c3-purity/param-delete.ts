// Alters its input: deletes a property of the argument.
export function withoutId(record: { id?: string; name: string }): { name: string } {
  delete record.id;
  return record;
}
