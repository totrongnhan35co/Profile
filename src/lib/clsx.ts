type Value = string | false | null | undefined;

export function clsx(...values: Value[]): string {
  return values.filter(Boolean).join(' ');
}
