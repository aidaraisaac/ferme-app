export type TypeEvenement = {
  cle: 'arrivee' | 'naissance' | 'perte' | 'vente' | 'sortie';
  nom: string;
  icone: string;
  signe: 1 | -1;
  aide: string;
};

export function typesPour(motNaissance: string): TypeEvenement[] {
  return [
    { cle: 'arrivee', nom: 'Arrivée', icone: 'login', signe: 1, aide: 'Animaux achetés ou reçus.' },
    { cle: 'naissance', nom: motNaissance, icone: 'baby-face-outline', signe: 1, aide: 'Petits nés ou éclos dans votre élevage.' },
    { cle: 'perte', nom: 'Perte', icone: 'minus-circle-outline', signe: -1, aide: 'Animaux morts ou disparus.' },
    { cle: 'vente', nom: 'Vente', icone: 'cash', signe: -1, aide: 'Animaux vendus.' },
    { cle: 'sortie', nom: 'Autre sortie', icone: 'logout', signe: -1, aide: 'Don, consommation à la ferme…' },
  ];
}