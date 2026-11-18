import { useEffect, useState } from 'react';
import { useRouter } from 'expo-router';
import { useSQLiteContext } from 'expo-sqlite';
import ChoixElevages from '@/components/ChoixElevages';

export default function Ajouter() {
  const db = useSQLiteContext();
  const router = useRouter();
  const [existants, setExistants] = useState<string[] | null>(null);

  useEffect(() => {
    db.getAllAsync<{ nom: string }>('SELECT nom FROM elevages').then((lignes) =>
      setExistants(lignes.map((l) => l.nom))
    );
  }, [db]);

  if (existants === null) return null;

  return (
    <ChoixElevages
      titre="Ajouter un élevage"
      sousTitre="Choisissez les animaux que vous ajoutez à votre ferme."
      existants={existants}
      bouton="Ajouter à ma ferme"
      onFermer={() => router.back()}
      onTermine={() => router.back()}
    />
  );
}