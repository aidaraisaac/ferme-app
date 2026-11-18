const MOIS = ['janv.', 'févr.', 'mars', 'avr.', 'mai', 'juin', 'juil.', 'août', 'sept.', 'oct.', 'nov.', 'déc.'];
const MOIS_LONGS = ['janvier', 'février', 'mars', 'avril', 'mai', 'juin', 'juillet', 'août', 'septembre', 'octobre', 'novembre', 'décembre'];

export function formaterMontant(n: number): string {
  return String(Math.round(n)).replace(/\B(?=(\d{3})+(?!\d))/g, ' ');
}

export function lireNombre(texte: string): number {
  const n = parseFloat(texte.replace(',', '.'));
  return Number.isFinite(n) ? n : 0;
}

export function signe(n: number): string {
  return n > 0 ? '+ ' : n < 0 ? '− ' : '';
}

export function depuisDate(d: Date): string {
  const mois = String(d.getMonth() + 1).padStart(2, '0');
  const jour = String(d.getDate()).padStart(2, '0');
  return `${d.getFullYear()}-${mois}-${jour}`;
}

export function versDate(iso: string): Date {
  const [annee, mois, jour] = iso.split('-').map(Number);
  return new Date(annee, mois - 1, jour);
}

export function dateIso(joursEnArriere = 0): string {
  const d = new Date();
  d.setDate(d.getDate() - joursEnArriere);
  return depuisDate(d);
}

export function libelleDate(iso: string): string {
  if (iso === dateIso(0)) return 'Aujourd’hui';
  if (iso === dateIso(1)) return 'Hier';
  const [annee, mois, jour] = iso.split('-');
  const suffixe = Number(annee) === new Date().getFullYear() ? '' : ` ${annee}`;
  return `${Number(jour)} ${MOIS[Number(mois) - 1]}${suffixe}`;
}

export function libelleMois(cleMois: string): string {
  const [annee, mois] = cleMois.split('-');
  const nom = MOIS_LONGS[Number(mois) - 1];
  return `${nom.charAt(0).toUpperCase()}${nom.slice(1)} ${annee}`;
}