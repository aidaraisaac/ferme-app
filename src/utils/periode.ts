import { depuisDate, libelleDate } from '@/utils/format';

export type Periode = { cle: string; debut?: string; fin?: string };

export const presets = [
  { cle: 'mois', nom: 'Ce mois' },
  { cle: 'mois-dernier', nom: 'Mois dernier' },
  { cle: '3-mois', nom: '3 derniers mois' },
  { cle: 'annee', nom: 'Cette année' },
  { cle: 'tout', nom: 'Tout' },
];

export function bornes(p: Periode): { debut: string | null; fin: string | null } {
  const auj = new Date();
  const a = auj.getFullYear();
  const m = auj.getMonth();
  switch (p.cle) {
    case 'mois':
      return { debut: depuisDate(new Date(a, m, 1)), fin: depuisDate(auj) };
    case 'mois-dernier':
      return { debut: depuisDate(new Date(a, m - 1, 1)), fin: depuisDate(new Date(a, m, 0)) };
    case '3-mois':
      return { debut: depuisDate(new Date(a, m - 2, 1)), fin: depuisDate(auj) };
    case 'annee':
      return { debut: depuisDate(new Date(a, 0, 1)), fin: depuisDate(auj) };
    case 'perso':
      return { debut: p.debut ?? null, fin: p.fin ?? null };
    default:
      return { debut: null, fin: null };
  }
}

export function nomPeriode(p: Periode): string {
  if (p.cle === 'perso' && p.debut && p.fin) {
    return p.debut === p.fin
      ? libelleDate(p.debut)
      : `${libelleDate(p.debut)} – ${libelleDate(p.fin)}`;
  }
  return presets.find((x) => x.cle === p.cle)?.nom ?? 'Tout';
}