/** Devolve a lista com o elemento do mesmo id substituído pela versão atualizada. */
export function replaceById<T extends { id: string }>(items: T[], updated: T): T[] {
  return items.map((item) => (item.id === updated.id ? updated : item));
}
