import { useLocalSearchParams, Stack, useRouter, Link } from 'expo-router'
import { useEffect, useState } from 'react'
import { ActivityIndicator, Text, View, Image, Alert, Pressable } from 'react-native'
import { Trail } from '../../types/trail'
import { API_URL } from '../../services/config'
import { stylesApp as styles } from '../../styles'
import { deleteSentier } from '../../services/trails'

export default function DetailSentier() {
    const router = useRouter()
    const { id } = useLocalSearchParams()
    const [trail, setTrail] = useState<Trail | null>(null)

    useEffect(() => {
        fetch(`${API_URL}/sentiers/${id}`)
        .then((r) => r.json())
        .then(setTrail);
    }, [id])

    const confirmerSuppression = () => {
        Alert.alert('Supprimer ce sentier ?', 'Cette action est définitive.', [
            { text: 'Annuler', style: 'cancel' },
            { text: 'Supprimer', style: 'destructive', onPress: async () => {
                if (!trail) return

                await deleteSentier(trail.id)
                
                router.back()
            } },
        ])
    }

    if (!trail) return <ActivityIndicator size="large" style={{ flex: 1 }} />

    return <View style={styles.page}>
        <Pressable onPress={confirmerSuppression} style={styles.delete}>
            <Text>Supprimer</Text>
        </Pressable>
        <Stack.Screen options={{ title: trail.nom }} />
        <Image source={{ uri: trail.photo }} style={styles.photo} />
        <Text style={styles.titre}>{trail.nom}</Text>
        <Text style={styles.meta}>{trail.difficulte} · {trail.distanceKm} km</Text>
    </View>
}