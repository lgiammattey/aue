/** Cor estável por nome, para o avatar de quem não tem foto. Todas passam com texto branco. */
const CORES = ['#0e7490', '#6d28d9', '#be185d', '#15803d', '#1d4ed8', '#b45309', '#c2410c', '#0f766e'] as const;

export function corDoAvatar(nome: string): string {
  let soma = 0;
  for (const letra of nome) soma = (soma * 31 + (letra.codePointAt(0) ?? 0)) % 9973;
  return CORES[soma % CORES.length];
}
