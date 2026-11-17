export function formaterMontant(n: number): string {
  return String(Math.round(n)).replace(/\B(?=(\d{3})+(?!\d))/g, ' ');
}

export function lireNombre(texte: string): number {
  const n = parseFloat(texte.replace(',', '.'));
  return Number.isFinite(n) ? n : 0;
}

export function dateIso(joursEnArriere = 0): string {
  const d = new Date();
  d.setDate(d.getDate() - joursEnArriere);
  const mois = String(d.getMonth() + 1).padStart(2, '0');
  const jour = String(d.getDate()).padStart(2, '0');
  return `${d.getFullYear()}-${mois}-${jour}`;
}

const MOIS = ['janv.', 'févr.', 'mars', 'avr.', 'mai', 'juin', 'juil.', 'août', 'sept.', 'oct.', 'nov.', 'déc.'];

export function libelleDate(iso: string): string {
  if (iso === dateIso(0)) return 'Aujourd’hui';
  if (iso === dateIso(1)) return 'Hier';
  const [, mois, jour] = iso.split('-');
  return `${Number(jour)} ${MOIS[Number(mois) - 1]}`;
}