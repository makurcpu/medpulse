import React from 'react';
import { Linking, Alert, View, Text, TouchableOpacity, Animated, StyleSheet } from 'react-native';

export interface MobileHotline {
  id: string;
  number: string;
  nameSw: string;
  nameEn: string;
  icon: string;
  color: string;
}

export interface EmergencyButtonProps {
  language?: 'sw' | 'en';
  position?: 'top-right' | 'top-left';
  size?: 'normal' | 'large';
  onPress?: (number: string) => void;
}

const HOTLINES: MobileHotline[] = [
  {
    id: '999',
    number: '999',
    nameSw: 'Dharura ya Kenya',
    nameEn: 'Kenya Emergency',
    icon: '🚨',
    color: '#DC2626',
  },
  {
    id: '112',
    number: '112',
    nameSw: 'Dharura ya Kimataifa',
    nameEn: 'International Emergency',
    icon: '🌍',
    color: '#DC2626',
  },
  {
    id: '1192',
    number: '1192',
    nameSw: 'Gari la Wagonjwa',
    nameEn: 'Ambulance',
    icon: '🚑',
    color: '#2563EB',
  },
  {
    id: '1190',
    number: '1190',
    nameSw: 'Dharura ya Polisi',
    nameEn: 'Police Emergency',
    icon: '👮',
    color: '#2563EB',
  },
];

/**
 * Emergency Button - One-tap emergency calling for mobile
 * Prominent floating button that opens emergency hotlines menu
 */
export const EmergencyButton: React.FC<EmergencyButtonProps> = ({
  language = 'sw',
  position = 'top-right',
  size = 'normal',
  onPress,
}) => {
  const [expanded, setExpanded] = React.useState(false);
  const pulseAnim = React.useRef(new Animated.Value(1)).current;

  React.useEffect(() => {
    // Pulse animation for attention
    const animation = Animated.loop(
      Animated.sequence([
        Animated.timing(pulseAnim, {
          toValue: 1.1,
          duration: 1000,
          useNativeDriver: true,
        }),
        Animated.timing(pulseAnim, {
          toValue: 1,
          duration: 1000,
          useNativeDriver: true,
        }),
      ])
    );
    animation.start();
    return () => animation.stop();
  }, []);

  const handleEmergencyCall = (hotline: MobileHotline) => {
    const title = language === 'sw' 
      ? `Piga Simu ${hotline.number}?` 
      : `Call ${hotline.number}?`;
    const message = language === 'sw'
      ? `${hotline.nameSw}\n\nUtapiga simu sasa hivi.`
      : `${hotline.nameEn}\n\nYou will call now.`;

    Alert.alert(
      title,
      message,
      [
        {
          text: language === 'sw' ? 'Sitisha' : 'Cancel',
          style: 'cancel',
        },
        {
          text: language === 'sw' ? 'Piga Simu' : 'Call',
          onPress: () => {
            onPress?.(hotline.number);
            Linking.openURL(`tel:${hotline.number}`);
            setExpanded(false);
          },
          style: 'destructive',
        },
      ]
    );
  };

  const buttonSize = size === 'large' ? 72 : 64;
  const positionStyle = position === 'top-right' 
    ? { top: 16, right: 16 } 
    : { top: 16, left: 16 };

  return (
    <View style={[styles.container, positionStyle]}>
      {expanded && (
        <View style={styles.menu}>
          <View style={styles.menuHeader}>
            <Text style={styles.menuTitle}>
              {language === 'sw' ? 'Nambari za Dharura' : 'Emergency Hotlines'}
            </Text>
            <TouchableOpacity onPress={() => setExpanded(false)}>
              <Text style={styles.closeButton}>✕</Text>
            </TouchableOpacity>
          </View>

          {HOTLINES.map((hotline) => (
            <TouchableOpacity
              key={hotline.id}
              style={styles.hotlineItem}
              onPress={() => handleEmergencyCall(hotline)}
            >
              <Text style={styles.hotlineIcon}>{hotline.icon}</Text>
              <View style={styles.hotlineInfo}>
                <Text style={styles.hotlineNumber}>{hotline.number}</Text>
                <Text style={styles.hotlineName}>
                  {language === 'sw' ? hotline.nameSw : hotline.nameEn}
                </Text>
              </View>
              <Text style={styles.callIcon}>📞</Text>
            </TouchableOpacity>
          ))}
        </View>
      )}

      <Animated.View style={{ transform: [{ scale: pulseAnim }] }}>
        <TouchableOpacity
          style={[
            styles.button,
            { width: buttonSize, height: buttonSize, borderRadius: buttonSize / 2 },
          ]}
          onPress={() => setExpanded(!expanded)}
          activeOpacity={0.8}
        >
          <Text style={styles.buttonIcon}>🚨</Text>
        </TouchableOpacity>
      </Animated.View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    position: 'absolute',
    zIndex: 50,
  },
  button: {
    backgroundColor: '#DC2626',
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 8,
  },
  buttonIcon: {
    fontSize: 32,
  },
  menu: {
    position: 'absolute',
    top: 80,
    right: 0,
    backgroundColor: '#DC2626',
    borderRadius: 12,
    padding: 16,
    minWidth: 280,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 8,
  },
  menuHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  menuTitle: {
    color: '#FFFFFF',
    fontSize: 18,
    fontWeight: 'bold',
  },
  closeButton: {
    color: '#FFFFFF',
    fontSize: 24,
    fontWeight: 'bold',
  },
  hotlineItem: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(255, 255, 255, 0.1)',
    borderRadius: 8,
    padding: 12,
    marginBottom: 8,
  },
  hotlineIcon: {
    fontSize: 24,
    marginRight: 12,
  },
  hotlineInfo: {
    flex: 1,
  },
  hotlineNumber: {
    color: '#FFFFFF',
    fontSize: 20,
    fontWeight: 'bold',
    fontFamily: 'monospace',
  },
  hotlineName: {
    color: '#FFFFFF',
    fontSize: 12,
    opacity: 0.9,
  },
  callIcon: {
    fontSize: 24,
  },
});

/**
 * Share Location Component - Share GPS location with emergency contacts
 */
export interface ShareLocationProps {
  language?: 'sw' | 'en';
  buttonStyle?: 'primary' | 'secondary';
  onShare?: (latitude: number, longitude: number) => void;
}

export const ShareLocation: React.FC<ShareLocationProps> = ({
  language = 'sw',
  buttonStyle = 'primary',
  onShare,
}) => {
  const [sharing, setSharing] = React.useState(false);

  const shareLocationWithEmergencyContact = async () => {
    setSharing(true);
    
    try {
      // This would use expo-location in a real implementation
      // For now, show a placeholder
      const message = language === 'sw'
        ? 'DHARURA: Ninahitaji msaada!\n\nMahali pangu:\nhttps://maps.google.com/?q=-1.2921,36.8219\n\nKutoka MedPulse Kenya'
        : 'EMERGENCY: I need help!\n\nMy location:\nhttps://maps.google.com/?q=-1.2921,36.8219\n\nShared from MedPulse Kenya';

      // Share API would be called here
      Alert.alert(
        language === 'sw' ? 'Shiriki Mahali' : 'Share Location',
        language === 'sw' 
          ? 'Mahali pako patashirikishwa na mawasiliano ya dharura.'
          : 'Your location will be shared with emergency contacts.',
        [
          { text: language === 'sw' ? 'Sawa' : 'OK' },
        ]
      );

      onShare?.(-1.2921, 36.8219);
    } catch (error) {
      Alert.alert(
        language === 'sw' ? 'Hitilafu' : 'Error',
        language === 'sw' 
          ? 'Imeshindwa kushiriki mahali'
          : 'Failed to share location'
      );
    } finally {
      setSharing(false);
    }
  };

  return (
    <TouchableOpacity
      style={[
        shareStyles.button,
        buttonStyle === 'primary' ? shareStyles.primary : shareStyles.secondary,
      ]}
      onPress={shareLocationWithEmergencyContact}
      disabled={sharing}
    >
      <Text style={shareStyles.buttonText}>
        {sharing 
          ? (language === 'sw' ? 'Inashiriki...' : 'Sharing...') 
          : (language === 'sw' ? '📍 Shiriki Mahali' : '📍 Share Location')}
      </Text>
    </TouchableOpacity>
  );
};

const shareStyles = StyleSheet.create({
  button: {
    paddingVertical: 12,
    paddingHorizontal: 24,
    borderRadius: 8,
    alignItems: 'center',
  },
  primary: {
    backgroundColor: '#DC2626',
  },
  secondary: {
    backgroundColor: '#2563EB',
  },
  buttonText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: 'bold',
  },
});
