import { useState, useEffect, useCallback } from 'react';
import { StatusBar } from 'expo-status-bar';
import { Link, useFocusEffect  } from 'expo-router';
import { ActivityIndicator, FlatList, Pressable, Text, TextInput, View } from 'react-native';
import {Card as TrailCard} from '../../components/Card';
import { type Trail } from '../../types/trail';
import { stylesApp as styles } from '../../styles';
import { getTrails } from '../../services/trails';
import { API_URL } from '../../services/config';

export default function Index() {
  const [recherche, setRecherche] = useState('');
  const [trails, setTrails] = useState<Trail[]>([]);
  const [chargement, setChargement] = useState(true);
  const [erreur, setErreur] = useState<string | null>(null)
  const [refreshing, setRefreshing] = useState(false)

  const charger = useCallback(async () => {
    try { setErreur(null); setTrails(await getTrails()) }
    catch (e) { setErreur('Impossible de charger les sentiers.') }
    finally { setChargement(false) }
  }, [])

  useFocusEffect(
    useCallback(() => { charger() }, [charger]),
  )

  const rafraichir = () => {
    setRefreshing(true)
    charger().finally(() => setRefreshing(false))   // un vrai appel réseau
  }

  useEffect(() => {
    charger().finally(() => setChargement(false))
  }, []);

  const resultats = trails.filter((s) =>
    s.nom.toLowerCase().includes(recherche.toLowerCase()),
  );

  if (chargement) {
    return <ActivityIndicator size="large" color="#135635" style={styles.centre} />
  }

  if (erreur) {
    return (
      <View style={styles.centre}>
        <Text style={styles.erreur}>{erreur}</Text>
        <Pressable onPress={() => { setChargement(true); charger().finally(() => setChargement(false)) }}>
          <Text style={styles.reessayer}>Réessayer</Text>
        </Pressable>
      </View>
    )
  }

  return (
    <View style={styles.container}>
      <Text style={styles.emoji}>🥾</Text>
      <Text style={styles.titre}>TrailMap</Text>
      <Text style={styles.sousTitre}>Trouvez votre prochaine randonnée</Text>
      <View>
      <Link href="/sentiers/nouveau" asChild>
        <Pressable style={styles.ajouter}><Text style={styles.ajouterTexte}>＋ Nouveau sentier</Text></Pressable>
      </Link>
      </View>
      <View>
        <TextInput placeholder="Rechercher un sentier…"
        value={recherche} onChangeText={setRecherche} />
      </View>

      <FlatList
        data={resultats}
        keyExtractor={(item) => String(item.id)}
        renderItem={({ item }) => <Link href={`/sentiers/${item.id}`} asChild>
          <Pressable>
            <TrailCard 
                nom={item.nom} 
                difficulte={item.difficulte}
                distanceKm={item.distanceKm}
                photo={{ uri: `${API_URL}${item.photo}` }}
              />
          </Pressable>
        </Link>}
        ItemSeparatorComponent={() => <View style={styles.separateur} />}
        ListEmptyComponent={<Text style={styles.vide}>Aucun sentier trouvé</Text>}
        refreshing={refreshing}
        onRefresh={rafraichir}
      />

      <StatusBar style="auto" />
    </View>
  );
}

