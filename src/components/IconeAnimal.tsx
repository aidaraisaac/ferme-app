import type { ComponentProps } from 'react';
import MaterialCommunityIcons from '@expo/vector-icons/MaterialCommunityIcons';
import { couleurs } from '@/constants/colors';

type NomIcone = ComponentProps<typeof MaterialCommunityIcons>['name'];

type Props = { nom: string; taille?: number; couleur?: string };

export default function IconeAnimal({ nom, taille = 24, couleur = couleurs.vert }: Props) {
  return (
    <MaterialCommunityIcons name={nom as NomIcone} size={taille} color={couleur} />
  );
}