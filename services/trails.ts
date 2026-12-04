import { API_SENTIERS_URL } from './config';

export const getTrails = async () => {
  const r = await fetch(`${API_SENTIERS_URL}`)
  if (!r.ok) throw new Error('Statut ' + r.status)
  return r.json()
};

export const getTrail = async (id: string) => {
  const r = await fetch(`${API_SENTIERS_URL}/${id}`)
  if (!r.ok) throw new Error('Statut ' + r.status)
  return r.json()
};

export const postSentier = async (sentier: { nom: string, difficulte: string, distanceKm: number, photo: string }) => {
  const r = await fetch(`${API_SENTIERS_URL}`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(sentier),
  })
  if (!r.ok) throw new Error('Statut ' + r.status)
  return r.json()
}

export const deleteSentier = async (id: number) => {
  const r = await fetch(`${API_SENTIERS_URL}/${id}`, {
    method: 'DELETE',
  })
  if (!r.ok) throw new Error('Statut ' + r.status)
  return r.json()
}