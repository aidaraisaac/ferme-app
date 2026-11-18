import { useRouter } from 'expo-router';
import ChoixElevages from '@/components/ChoixElevages';

export default function Bienvenue() {
  const router = useRouter();
  return (
    <ChoixElevages
      titre="Qu’élevez-vous ?"
      sousTitre="Choisissez un ou plusieurs animaux. Vous pourrez en ajouter d’autres plus tard."
      existants={[]}
      bouton="Commencer"
      onTermine={() => router.replace('/')}
    />
  );
}