import { View, Text, ScrollView, TouchableOpacity, StyleSheet } from 'react-native';
import { EmergencyButton } from '@medpulse/ui/EmergencyButton.native';
import { useRouter } from 'expo-router';

export default function HomeScreen() {
  const router = useRouter();

  return (
    <View style={styles.container}>
      <EmergencyButton language="sw" position="top-right" size="large" />

      <ScrollView style={styles.content}>
        {/* Hero Section */}
        <View style={styles.hero}>
          <Text style={styles.logo}>💓</Text>
          <Text style={styles.title}>MedPulse</Text>
          <Text style={styles.tagline}>Afya Yako, Msaada Wako</Text>
        </View>

        {/* Quick Actions */}
        <View style={styles.actions}>
          <ActionCard
            icon="🏥"
            title="Tafuta Vituo"
            subtitle="Hospitali na kliniki karibu nawe"
            onPress={() => router.push('/facilities')}
          />
          <ActionCard
            icon="🤖"
            title="Msaidizi wa AI"
            subtitle="Pata ushauri wa haraka"
            onPress={() => router.push('/chat')}
          />
          <ActionCard
            icon="🚑"
            title="Gari la Wagonjwa"
            subtitle="Piga simu 1192"
            onPress={() => {}}
          />
        </View>

        {/* Stats */}
        <View style={styles.stats}>
          <StatCard number="47" label="Kaunti" />
          <StatCard number="290" label="Majimbo" />
          <StatCard number="24/7" label="Msaada" />
        </View>
      </ScrollView>
    </View>
  );
}

function ActionCard({ icon, title, subtitle, onPress }: any) {
  return (
    <TouchableOpacity style={styles.actionCard} onPress={onPress}>
      <Text style={styles.actionIcon}>{icon}</Text>
      <Text style={styles.actionTitle}>{title}</Text>
      <Text style={styles.actionSubtitle}>{subtitle}</Text>
    </TouchableOpacity>
  );
}

function StatCard({ number, label }: { number: string; label: string }) {
  return (
    <View style={styles.statCard}>
      <Text style={styles.statNumber}>{number}</Text>
      <Text style={styles.statLabel}>{label}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F9FAFB' },
  content: { flex: 1 },
  hero: { backgroundColor: '#DC2626', padding: 32, alignItems: 'center' },
  logo: { fontSize: 64 },
  title: { fontSize: 48, fontWeight: 'bold', color: '#FFF', marginTop: 8 },
  tagline: { fontSize: 18, color: '#FFF', opacity: 0.9, marginTop: 4 },
  actions: { padding: 16, gap: 12 },
  actionCard: { backgroundColor: '#FFF', padding: 20, borderRadius: 12, shadowColor: '#000', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.1, shadowRadius: 4, elevation: 3 },
  actionIcon: { fontSize: 40, marginBottom: 8 },
  actionTitle: { fontSize: 20, fontWeight: 'bold', color: '#1F2937' },
  actionSubtitle: { fontSize: 14, color: '#6B7280', marginTop: 4 },
  stats: { flexDirection: 'row', padding: 16, gap: 12, justifyContent: 'space-around' },
  statCard: { alignItems: 'center' },
  statNumber: { fontSize: 32, fontWeight: 'bold', color: '#DC2626' },
  statLabel: { fontSize: 14, color: '#6B7280', marginTop: 4 },
});
