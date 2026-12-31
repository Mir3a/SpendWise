import { Alert, Linking, Platform } from 'react-native';

export function showSettingsAlert(title: string, message: string) {
  if (Platform.OS === 'web') {
    if (typeof window !== 'undefined') {
      window.alert(`${title}\n\n${message}\n\nUse your browser's site settings to allow camera access.`);
    }
    return;
  }

  Alert.alert(title, message, [
    { text: 'Cancel', style: 'cancel' },
    {
      text: 'Open Settings',
      onPress: () => {
        void Linking.openSettings().catch(() => {
          Alert.alert('Unable to open Settings', 'Please open your device settings and allow camera access for SpendWise.');
        });
      },
    },
  ]);
}
