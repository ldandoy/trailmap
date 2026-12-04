import { useState } from 'react'
import { useRouter } from 'expo-router'
import { postSentier } from '../../services/trails'
import { Pressable, TextInput, Text } from 'react-native'
import { stylesApp as styles } from '../../styles'

export default function FormSentier() {
  const router = useRouter()
  const [nom, setNom] = useState('')
  const [difficulte, setDifficulte] = useState('')
  const [distance, setDistance] = useState('')       // texte : un TextInput renvoie TOUJOURS du texte
  const [erreur, setErreur] = useState<string | null>(null)
  const [envoi, setEnvoi] = useState(false)

  const valider = async () => {
    if (!nom.trim() || !difficulte.trim() || !distance.trim()) {
        setErreur('Tous les champs sont obligatoires')
        return
    }
    const km = Number(distance)
    if (Number.isNaN(km)) {
        setErreur('La distance doit être un nombre')
        return
    }
      
    try {
        setEnvoi(true)
        console.log('Envoi du sentier', { nom, difficulte, distanceKm: km })
        await postSentier({
            nom, difficulte, distanceKm: km,
            photo: `https://picsum.photos/seed/${encodeURIComponent(nom)}/400/300`,
        })
        if (router.canGoBack()) {
            router.back()
        } else {
            router.replace('/')
        }
    } catch (e) {
        setErreur("Impossible d'enregistrer. L'API est-elle lancée ?")
        setEnvoi(false)
    }
}

    return (
        <>
            <TextInput placeholder="Nom du sentier" value={nom} onChangeText={setNom} style={styles.champ} />
            <TextInput placeholder="Difficulté"     value={difficulte} onChangeText={setDifficulte} style={styles.champ} />
            <TextInput placeholder="Distance (km)"  value={distance} onChangeText={setDistance}
            keyboardType="numeric" style={styles.champ} />

            {erreur && <Text style={styles.erreur}>{erreur}</Text>}

            <Pressable onPress={valider} disabled={envoi} style={styles.bouton}>
                <Text style={styles.boutonTexte}>{envoi ? 'Enregistrement…' : 'Enregistrer'}</Text>
            </Pressable>
        </>
    )

}