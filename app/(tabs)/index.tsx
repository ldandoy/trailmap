import { useState, useEffect } from 'react';
import { StatusBar } from 'expo-status-bar';
import { FlatList, Pressable, Text, TextInput, View } from 'react-native';
import {Card as TrailCard} from '../components/Card';
import { type Trail } from '../types/trail';
import { stylesApp as styles } from '../styles';
import { getTrails } from '../services/trails';
import { API_URL } from '../services/config';
import { Link } from 'expo-router/build/react-navigation/native/Link';

export default function App() {
  const [recherche, setRecherche] = useState('');
  const [trails, setTrails] = useState<Trail[]>([]);

  useEffect(() => {
    const fetchData = async () => {
      const trails = await getTrails();
      // console.log('Trails fetched in App:', trails);
      setTrails(trails);
    };
    
    fetchData();
  }, []);

  const resultats = trails.filter((s) =>
    s.nom.toLowerCase().includes(recherche.toLowerCase()),
  );

  return (
    <View style={styles.container}>
      <Text style={styles.emoji}>🥾</Text>
      <Text style={styles.titre}>TrailMap</Text>
      <Text style={styles.sousTitre}>Trouvez votre prochaine randonnée</Text>
      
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
      />

      <StatusBar style="auto" />
    </View>
  );
}

