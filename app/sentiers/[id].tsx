import { useLocalSearchParams } from 'expo-router'
import { useEffect, useState } from 'react'
import { ActivityIndicator, Text } from 'react-native'
import { Trail } from '../../types/trail'
import { API_URL } from '../../services/config'

export default function DetailSentier() {
    const { id } = useLocalSearchParams()
    const [trail, setTrail] = useState<Trail | null>(null)

    useEffect(() => {
        fetch(`${API_URL}/sentiers/${id}`)
        .then((r) => r.json())
        .then(setTrail);
    }, [id])

    if (!trail) return <ActivityIndicator size="large" style={{ flex: 1 }} />

    return <Text>Sentier n° {id}</Text>
}