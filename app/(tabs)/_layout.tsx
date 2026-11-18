import { Tabs } from 'expo-router'
import { Ionicons } from '@expo/vector-icons'

export default function TabsLayout() {
  return (
    <Tabs screenOptions={{ tabBarActiveTintColor: '#135635' }}>
      <Tabs.Screen name="index" options={{ title: 'Sentiers',
        tabBarIcon: ({ color, size }) => <Ionicons name="trail-sign" color={color} size={size} /> }} />
      <Tabs.Screen name="favoris" options={{ title: 'Favoris',
        tabBarIcon: ({ color, size }) => <Ionicons name="heart" color={color} size={size} /> }} />
      <Tabs.Screen name="carte" options={{ title: 'Carte',
        tabBarIcon: ({ color, size }) => <Ionicons name="map" color={color} size={size} /> }} />
    </Tabs>
  )
}