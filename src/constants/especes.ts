export type Espece = {
  nom: string;
  icone: string;
  motNaissance: string;
};

export const especes: Espece[] = [
  { nom: 'Pondeuses', icone: 'egg', motNaissance: 'Éclosion' },
  { nom: 'Poulets de chair', icone: 'food-drumstick', motNaissance: 'Éclosion' },
  { nom: 'Lapins', icone: 'rabbit', motNaissance: 'Mise bas' },
  { nom: 'Chèvres', icone: 'paw', motNaissance: 'Mise bas' },
  { nom: 'Moutons', icone: 'sheep', motNaissance: 'Mise bas' },
  { nom: 'Porcs', icone: 'pig', motNaissance: 'Mise bas' },
  { nom: 'Bovins', icone: 'cow', motNaissance: 'Mise bas' },
  { nom: 'Pintades', icone: 'bird', motNaissance: 'Éclosion' },
  { nom: 'Canards', icone: 'duck', motNaissance: 'Éclosion' },
];