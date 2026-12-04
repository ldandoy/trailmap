
# Développement mobile

<div class="text-xl opacity-90 mt-4">Séance 7 — Écrire des données</div>

<div class="mt-10 text-base opacity-80">
ECE · 24 h · 12 séances · POST · PUT · DELETE
</div>

<!--
On passe de "lire" à "écrire". Trois piliers : (1) une couche api.ts qui range
tous les appels ; (2) un formulaire validé qui POST ; (3) useFocusEffect pour
que la liste se rafraîchisse au retour. La suppression via Alert.alert est le
petit plaisir de la séance. Bien insister sur le header Content-Type, oublié une
fois sur deux, et sur le fait que la donnée persiste VRAIMENT dans db.json.
-->

---
layout: default
---

# Là où on s'est arrêté

Notre application **lit** des données : liste, détail, recherche, navigation. Mais elle ne fait que **consulter**. On ne peut rien créer, rien modifier, rien supprimer.

Aujourd'hui, on **écrit**. À la fin, on pourra ajouter un sentier depuis un formulaire, l'éditer, le supprimer — et ces changements **persisteront** dans `db.json`.

<div class="mt-4">

Trois choses à mettre en place :

- une **couche `api.ts`** qui range proprement tous les appels réseau ;
- un **formulaire** validé qui envoie en `POST` ;
- le **rafraîchissement** de la liste au retour du formulaire.

</div>

---
layout: section
---

# 1. Écrire, en HTTP

---
layout: default
---

# Les verbes de l'écriture

Jusqu'ici on ne faisait que du `GET` (lire). Écrire, c'est utiliser trois autres verbes HTTP. json-server les comprend tous.

| Verbe | Ce qu'il fait | URL |
|---|---|---|
| `GET` | **lire** (déjà vu) | `/sentiers` · `/sentiers/1` |
| `POST` | **créer** un nouvel élément | `/sentiers` |
| `PUT` | **remplacer** un élément existant | `/sentiers/1` |
| `DELETE` | **supprimer** un élément | `/sentiers/1` |

<div class="mt-4">

Le `fetch` d'écriture prend des **options** en second argument : le verbe, les en-têtes, et le **corps** (les données à envoyer, en JSON).

</div>

```tsx
await fetch(`${API_URL}/sentiers`, {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },   // « j'envoie du JSON »
  body: JSON.stringify(donnees),                       // l'objet → texte JSON
})
```

<div class="mt-2 opacity-90">

L'en-tête `Content-Type: application/json` est **obligatoire** : sans lui, json-server ne comprend pas le corps et enregistre un objet vide. C'est l'oubli classique.

</div>

---
layout: section
---

# 2. Une couche `api.ts`

---
layout: default
---

# Pourquoi ranger les appels

On va bientôt avoir cinq appels réseau (lire tout, lire un, créer, modifier, supprimer). Les éparpiller dans les écrans, c'est se condamner à copier-coller le même `fetch` partout.

On les **regroupe** dans `api.ts` : une fonction par action. Les écrans ne verront plus jamais un `fetch` — juste `creerSentier(...)`, `supprimerSentier(...)`.

| Fonction | Verbe | Rôle |
|---|---|---|
| `getSentiers()` | GET | la liste complète |
| `getSentier(id)` | GET | un sentier |
| `creerSentier(data)` | POST | en créer un |
| `modifierSentier(id, data)` | PUT | en remplacer un |
| `supprimerSentier(id)` | DELETE | en supprimer un |

<div class="mt-3 opacity-80">

C'est le premier pas vers une architecture propre : l'**interface** (les écrans) ne sait pas *comment* on parle au réseau ; elle demande, `api.ts` s'en occupe.

</div>

---
layout: default
---

# `api.ts` — les lectures (GET)

On complète le fichier de la séance 5. Un type `NouveauSentier` décrit un sentier **sans `id`** — c'est json-server qui l'attribue à la création.

```ts
// api.ts
export type Sentier = { id: number; nom: string; difficulte: string; distanceKm: number; photo: string }
export type NouveauSentier = Omit<Sentier, 'id'>   // le type Sentier, sans le champ id

export async function getSentiers(): Promise<Sentier[]> {
  const r = await fetch(`${API_URL}/sentiers`)
  if (!r.ok) throw new Error('Statut ' + r.status)
  return r.json()
}

export async function getSentier(id: number): Promise<Sentier> {
  const r = await fetch(`${API_URL}/sentiers/${id}`)
  if (!r.ok) throw new Error('Statut ' + r.status)
  return r.json()
}
```

<div class="mt-2 opacity-80">

`Omit<Sentier, 'id'>` = le type `Sentier` sans son `id`. `getSentier` servira au détail et à l'édition.

</div>

---
layout: default
---

# `api.ts` — créer (POST)

Créer, c'est un `POST` sur la collection `/sentiers`, avec les données dans le **corps** de la requête.

```ts
export async function creerSentier(data: NouveauSentier): Promise<Sentier> {
  const r = await fetch(`${API_URL}/sentiers`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },   // « j'envoie du JSON »
    body: JSON.stringify(data),                          // l'objet → texte JSON
  })
  if (!r.ok) throw new Error('Statut ' + r.status)
  return r.json()                                        // le sentier créé, avec son id
}
```

<div class="mt-3 opacity-90">

L'en-tête `Content-Type: application/json` est **obligatoire** : sans lui, json-server enregistre un objet vide. En retour, il renvoie le sentier créé, **id compris** — on le transmet à l'appelant.

</div>

---
layout: default
---

# `api.ts` — modifier & supprimer (PUT / DELETE)

`PUT` remplace un sentier existant, `DELETE` le supprime. Les deux ciblent un élément précis par son `id`.

```ts
export async function modifierSentier(id: number, data: NouveauSentier): Promise<Sentier> {
  const r = await fetch(`${API_URL}/sentiers/${id}`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(data),
  })
  if (!r.ok) throw new Error('Statut ' + r.status)
  return r.json()
}

export async function supprimerSentier(id: number): Promise<void> {
  const r = await fetch(`${API_URL}/sentiers/${id}`, { method: 'DELETE' })
  if (!r.ok) throw new Error('Statut ' + r.status)
}
```

<div class="mt-2 opacity-80">

`DELETE` ne renvoie rien d'utile : la fonction est en `Promise<void>`, on vérifie juste `r.ok`.

</div>

---
layout: default
---

# La liste devient plus simple

Grâce à `api.ts`, la fonction `charger` de la liste se réduit à un appel. Plus de `fetch`, plus d'URL, plus de `.json()` dans l'écran.

```tsx
// app/(tabs)/index.tsx
import { getSentiers } from '../../api'

const charger = async () => {
  try {
    setErreur(null)
    setSentiers(await getSentiers())     // tout le réseau est dans api.ts
  } catch (e) {
    setErreur('Impossible de charger les sentiers.')
  }
}
```

<div class="mt-4 opacity-90">

C'est le bénéfice concret d'une couche dédiée : les écrans deviennent **courts et lisibles**. Le jour où l'URL de l'API change, on modifie **un** fichier.

</div>

---
layout: section
---

# 3. Le formulaire d'ajout

---
layout: default
---

# La route du formulaire, et le bouton « ＋ »

On crée un écran de formulaire. Son URL sera `/sentiers/nouveau`.

```bash
touch app/sentiers/nouveau.tsx
```

Et on ajoute, en haut de la liste, un lien vers ce formulaire :

```tsx
<Link href="/sentiers/nouveau" asChild>
  <Pressable style={styles.ajouter}><Text style={styles.ajouterTexte}>＋ Nouveau sentier</Text></Pressable>
</Link>
```

<div class="mt-3 opacity-90">

Subtilité : `/sentiers/nouveau` pourrait ressembler à `/sentiers/[id]` avec `id = "nouveau"`. Mais Expo Router donne **toujours la priorité à la route la plus précise** : le fichier `nouveau.tsx` (fixe) l'emporte sur `[id].tsx` (dynamique). Aucun conflit.

</div>

---
layout: default
---

# Les champs contrôlés

Le formulaire, ce sont des `TextInput` contrôlés — exactement comme la barre de recherche de la séance 3, un état par champ.

```tsx
// app/sentiers/nouveau.tsx
import { useState } from 'react'
import { useRouter } from 'expo-router'
import { creerSentier } from '../../api'

export default function FormSentier() {
  const router = useRouter()
  const [nom, setNom] = useState('')
  const [difficulte, setDifficulte] = useState('')
  const [distance, setDistance] = useState('')       // texte : un TextInput renvoie TOUJOURS du texte
  const [erreur, setErreur] = useState<string | null>(null)
  const [envoi, setEnvoi] = useState(false)

  // … valider() et le rendu sur les slides suivantes …
}
```

<div class="mt-3 opacity-90">

Notez `distance` en **texte**, pas en nombre : un `TextInput` renvoie toujours une chaîne, même avec le clavier numérique. On la convertira au moment de valider.

</div>

---
layout: default
---

# Valider avant d'envoyer

Avant tout `POST`, on vérifie la saisie. Une validation simple mais réelle : champs non vides, et distance numérique.

```tsx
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
  // … envoi sur la slide suivante …
}
```

| Contrôle | Pourquoi |
|---|---|
| `.trim()` non vide | un espace n'est pas une vraie saisie |
| `Number(distance)` + `isNaN` | « 7 » devient `7` ; « sept » est refusé |

<div class="mt-2 opacity-80">

On valide **avant** d'appeler le réseau : inutile de déranger l'API pour des données qu'on sait mauvaises.

</div>

---
layout: default
---

# Envoyer, puis revenir

Saisie valide : on envoie via `creerSentier`, et on **revient** à la liste avec `router.back()`.

```tsx
  try {
    setEnvoi(true)
    await creerSentier({
      nom, difficulte, distanceKm: km,
      photo: `https://picsum.photos/seed/${encodeURIComponent(nom)}/400/300`,
    })
    router.back()                    // retour à la liste
  } catch (e) {
    setErreur("Impossible d'enregistrer. L'API est-elle lancée ?")
    setEnvoi(false)
  }
}
```

<div class="mt-3 opacity-90">

`router.back()` referme le formulaire et revient à la liste. Le rendu du formulaire — les champs et le bouton — est sur la slide suivante.

</div>

---
layout: default
---

# Le rendu du formulaire

Trois `TextInput`, un message d'erreur éventuel, et un bouton **désactivé pendant l'envoi** (pour éviter le double-clic qui créerait deux sentiers).

```tsx
<TextInput placeholder="Nom du sentier" value={nom} onChangeText={setNom} style={styles.champ} />
<TextInput placeholder="Difficulté"     value={difficulte} onChangeText={setDifficulte} style={styles.champ} />
<TextInput placeholder="Distance (km)"  value={distance} onChangeText={setDistance}
  keyboardType="numeric" style={styles.champ} />

{erreur && <Text style={styles.erreur}>{erreur}</Text>}

<Pressable onPress={valider} disabled={envoi} style={styles.bouton}>
  <Text style={styles.boutonTexte}>{envoi ? 'Enregistrement…' : 'Enregistrer'}</Text>
</Pressable>
```

<div class="mt-2 opacity-80">

`keyboardType="numeric"` fait apparaître le **clavier chiffres** pour la distance. `disabled={envoi}` verrouille le bouton le temps de l'appel réseau.

</div>

---
layout: section
---

# 4. Rafraîchir la liste au retour

---
layout: default
---

# `useEffect` ne suffit plus

On crée un sentier, `router.back()` nous ramène à la liste… mais **le nouveau sentier n'apparaît pas**. Normal : la liste a été chargée **une fois**, au montage, avec `useEffect(…, [])`. Revenir dessus ne la recharge pas.

Il faut recharger **chaque fois que l'écran redevient visible**. C'est exactement le rôle de **`useFocusEffect`**, fourni par Expo Router.

| Hook | Se déclenche… |
|---|---|
| `useEffect(…, [])` | une fois, au **montage** de l'écran |
| `useFocusEffect(…)` | **chaque fois** que l'écran (re)devient au premier plan |

<div class="mt-3 opacity-90">

Après un ajout, une édition ou une suppression, on revient sur la liste : elle **regagne le focus**, `useFocusEffect` se déclenche, et les données fraîches s'affichent.

</div>

---
layout: default
---

# La liste avec `useFocusEffect`

On remplace le `useEffect` de chargement. `charger` devient un `useCallback` (une fonction stable), et on la déclenche à chaque focus.

```tsx
import { useFocusEffect } from 'expo-router'
import { useCallback, useState } from 'react'
import { getSentiers } from '../../api'

const [chargement, setChargement] = useState(true)

const charger = useCallback(async () => {
  try { setErreur(null); setSentiers(await getSentiers()) }
  catch (e) { setErreur('Impossible de charger les sentiers.') }
  finally { setChargement(false) }
}, [])

useFocusEffect(
  useCallback(() => { charger() }, [charger]),
)
```

<div class="mt-2 opacity-90">

Le spinner plein écran ne s'affiche qu'**au tout premier chargement** (`chargement` passe à `false` et n'y revient plus). Les rechargements suivants, au retour sur l'onglet, sont **discrets** : la liste se met à jour en place, sans clignoter.

</div>

---
layout: section
---

# 5. Supprimer, avec confirmation

---
layout: default
---

# `Alert.alert` : la confirmation native

Une suppression est **irréversible** : on ne la déclenche jamais sans confirmation. `Alert.alert` affiche la boîte de dialogue **native** du téléphone.

```tsx
import { Alert } from 'react-native'
import { useRouter } from 'expo-router'
import { supprimerSentier } from '../../api'

const confirmerSuppression = () => {
  Alert.alert('Supprimer ce sentier ?', 'Cette action est définitive.', [
    { text: 'Annuler', style: 'cancel' },
    { text: 'Supprimer', style: 'destructive', onPress: async () => {
      await supprimerSentier(sentier.id)
      router.back()                 // retour à la liste, qui se rafraîchit au focus
    } },
  ])
}
```

| Élément | Rôle |
|---|---|
| 1er/2e argument | titre et message de la boîte |
| tableau de boutons | chaque bouton a un `text`, un `style`, un `onPress` |
| `style: 'destructive'` | affiche le bouton en **rouge** (convention iOS) |

<div class="mt-2 opacity-80">

Ce bouton vit sur l'écran de détail. Après suppression, `router.back()` ramène à la liste, que `useFocusEffect` rafraîchit : le sentier a disparu.

</div>

---
layout: section
---

# 6. Éditer : le même formulaire

---
layout: default
---

# Un formulaire, deux usages

Pas besoin d'un second écran pour l'édition : c'est le **même formulaire**, mais **pré-rempli** et qui appelle `modifierSentier` au lieu de `creerSentier`. On le distingue par un paramètre `id` optionnel dans l'URL.

```tsx
// app/sentiers/nouveau.tsx — on lit un id ÉVENTUEL
import { useLocalSearchParams } from 'expo-router'
import { getSentier, creerSentier, modifierSentier } from '../../api'

const { id } = useLocalSearchParams<{ id?: string }>()
const enEdition = Boolean(id)

// si on édite, on pré-remplit les champs depuis l'API
useEffect(() => {
  if (!id) return
  getSentier(Number(id)).then((s) => {
    setNom(s.nom); setDifficulte(s.difficulte); setDistance(String(s.distanceKm))
  })
}, [id])
```

<div class="mt-2 opacity-90">

`String(s.distanceKm)` : le champ attend du **texte**, on reconvertit le nombre en chaîne pour le pré-remplir. Symétrique du `Number(distance)` de la validation.

</div>

---
layout: default
---

# Créer ou modifier, selon le contexte

Au moment d'envoyer, on choisit la bonne fonction. Et sur l'écran de détail, un bouton « Éditer » ouvre le formulaire **avec** l'`id`.

```tsx
// dans valider(), après la validation :
const donnees = { nom, difficulte, distanceKm: km,
  photo: `https://picsum.photos/seed/${encodeURIComponent(nom)}/400/300` }

if (enEdition) await modifierSentier(Number(id), donnees)
else           await creerSentier(donnees)
router.back()
```

```tsx
// app/sentiers/[id].tsx — le bouton d'édition passe l'id en paramètre
<Link href={`/sentiers/nouveau?id=${sentier.id}`} asChild>
  <Pressable style={styles.editer}><Text>Éditer</Text></Pressable>
</Link>
```

<div class="mt-2 opacity-80">

Un seul formulaire pour créer **et** éditer : moins de code, un seul endroit à corriger. C'est le même principe que le composant `TrailCard` réutilisable de la séance 2.

</div>

---
layout: section
---

# 7. Atelier

---
layout: default
---

# À faire maintenant

Objectif : **un CRUD complet sur les sentiers, qui persiste dans `db.json`.**

1. Compléter `api.ts` : `getSentier`, `creerSentier`, `modifierSentier`, `supprimerSentier`
2. Faire passer la liste par `getSentiers()` et `useFocusEffect`
3. Créer `app/sentiers/nouveau.tsx` : formulaire, validation, `POST`, `router.back()`
4. Ajouter le bouton « ＋ Nouveau sentier » en haut de la liste
5. Vérifier que le nouveau sentier apparaît **et** persiste (rouvrez `db.json`)
6. Ajouter la suppression sur le détail (`Alert.alert` + `supprimerSentier`)
7. Ajouter l'édition : `id` optionnel dans le formulaire + bouton « Éditer » sur le détail
8. **Test de bout en bout** : créer → éditer → supprimer, sans jamais recharger l'app à la main

<div class="mt-3 opacity-80">

Preuve que ça marche vraiment : après chaque action, votre fichier `db.json` doit refléter le changement. Ouvrez-le, regardez.

</div>

---
layout: default
---

# Les erreurs qu'on va rencontrer

<div class="oc-col1-40">

| Symptôme | Ce qu'il veut dire | La solution |
|---|---|---|
| L'objet créé est **vide** dans `db.json` | En-tête `Content-Type` oublié | L'ajouter, avec `JSON.stringify(body)` |
| Le nouveau sentier n'apparaît pas au retour | Liste chargée avec `useEffect(…, [])` | Passer à `useFocusEffect` |
| `distanceKm` vaut `"7"` (texte) | Pas de conversion avant l'envoi | `Number(distance)` avant le `POST` |
| Le `catch` ne se déclenche jamais sur erreur | `fetch` ne lève pas sur `4xx`/`5xx` | Tester `if (!r.ok) throw …` |
| L'édition part sur un formulaire vide | `id` non lu ou pré-remplissage absent | `useLocalSearchParams` + `useEffect([id])` |
| La suppression n'attend pas de confirmation | Pas de `Alert.alert` | Envelopper l'action dans le dialogue |

</div>

---
layout: default
---

# Ce qu'on a mis en place

```ts
// api.ts — toute l'écriture, rangée
export async function creerSentier(data: NouveauSentier) { /* POST  */ }
export async function modifierSentier(id: number, data: NouveauSentier) { /* PUT */ }
export async function supprimerSentier(id: number) { /* DELETE */ }
```

```tsx
// le formulaire : valider → créer ou modifier → revenir
if (enEdition) await modifierSentier(Number(id), donnees)
else           await creerSentier(donnees)
router.back()

// la liste se rafraîchit à chaque retour
useFocusEffect(useCallback(() => { charger() }, [charger]))

// la suppression, jamais sans confirmation
Alert.alert('Supprimer ?', 'Définitif.', [{ text: 'Annuler' }, { text: 'Supprimer', onPress: … }])
```

---
layout: default
---

# Séance prochaine

**Séance 8 — État global & persistance.**

Souvenez-vous du **favori ❤️** de la séance 3 : il fonctionne, mais chaque carte garde son état **dans son coin**. Impossible d'avoir un onglet « Favoris » qui les rassemble, et tout est **perdu** au redémarrage de l'app.

On va régler les deux : un **état global** partagé par toute l'app (le *Context*), pour que l'onglet Favoris connaisse les choix faits dans la liste ; et **`AsyncStorage`**, pour que les favoris **survivent** à la fermeture de l'app. L'onglet Favoris, laissé vide en séance 6, prendra enfin vie.

<div class="mt-6">

**Pour la prochaine fois** — assurez-vous d'avoir :

</div>

```bash
# créer, éditer et supprimer un sentier, avec persistance dans db.json
npx json-server db.json --host 0.0.0.0     # terminal 1
npx expo start                              # terminal 2
```
