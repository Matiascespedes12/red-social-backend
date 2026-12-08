// Quita los espacios del principio y del final de un texto antes de validarlo
export const recortar = ({ value }: { value: unknown }) =>
  typeof value === 'string' ? value.trim() : value;
