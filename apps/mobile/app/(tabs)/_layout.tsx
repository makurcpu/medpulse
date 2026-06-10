import { Tabs } from 'expo-router';
import { View, Text } from 'react-native';

export default function TabLayout() {
  return (
    <Tabs
      screenOptions={{
        tabBarActiveTintColor: '#DC2626',
        tabBarStyle: { backgroundColor: '#FFFFFF' },
      }}
    >
      <Tabs.Screen
        name="index"
        options={{
          title: 'Nyumbani', // Home
          tabBarIcon: ({ color }) => <Text style={{ color, fontSize: 24 }}>🏠</Text>,
        }}
      />
      <Tabs.Screen
        name="facilities"
        options={{
          title: 'Vituo', // Facilities
          tabBarIcon: ({ color }) => <Text style={{ color, fontSize: 24 }}>🏥</Text>,
        }}
      />
      <Tabs.Screen
        name="chat"
        options={{
          title: 'Msaada', // Help
          tabBarIcon: ({ color }) => <Text style={{ color, fontSize: 24 }}>🤖</Text>,
        }}
      />
      <Tabs.Screen
        name="profile"
        options={{
          title: 'Wasifu', // Profile
          tabBarIcon: ({ color }) => <Text style={{ color, fontSize: 24 }}>👤</Text>,
        }}
      />
    </Tabs>
  );
}
