import * as ImagePicker from 'expo-image-picker';
import { SymbolView } from 'expo-symbols';
import { useEffect, useRef, useState } from 'react';
import { Keyboard, Platform, Pressable, StyleSheet, Text, View } from 'react-native';

import { FontSize, Radius, Spacing } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';
import { showSettingsAlert } from '@/utils/permissions';

export default function ReceiptPhotoPicker() {
  const theme = useTheme();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const pickerOpen = useRef(false);
  const mounted = useRef(false);

  useEffect(() => {
    mounted.current = true;
    return () => { mounted.current = false; };
  }, []);

  function beginPicker() {
    if (pickerOpen.current) return false;
    pickerOpen.current = true;
    setBusy(true);
    setError('');
    Keyboard.dismiss();
    return true;
  }

  function endPicker() {
    pickerOpen.current = false;
    if (mounted.current) setBusy(false);
  }

  async function takePhoto() {
    if (!beginPicker()) return;
    try {
      // Browsers use a file input and require it to open directly from the tap.
      if (Platform.OS === 'web') {
        const result = ImagePicker.launchCameraAsync({ mediaTypes: ['images'] });
        endPicker(); // Some browsers do not report picker cancellation.
        await result;
        return;
      }
      const permission = await ImagePicker.requestCameraPermissionsAsync();
      if (!permission.granted) {
        if (permission.canAskAgain) {
          if (mounted.current) setError('Camera access is required to photograph a receipt. You can still save this expense without a photo.');
        } else {
          showSettingsAlert('Camera access disabled', 'Enable camera access in Settings to photograph receipts. You can still save expenses without a receipt.');
        }
        return;
      }
      await ImagePicker.launchCameraAsync({ mediaTypes: ['images'] });
    } catch {
      if (Platform.OS === 'web') endPicker();
      if (mounted.current) setError('Could not open the camera. You can still save this expense without a photo.');
    } finally {
      if (Platform.OS !== 'web') endPicker();
    }
  }

  async function chooseFromGallery() {
    if (!beginPicker()) return;
    try {
      const result = ImagePicker.launchImageLibraryAsync({ mediaTypes: ['images'] });
      if (Platform.OS === 'web') endPicker(); // Browser cancellation may not resolve the promise.
      await result;
    } catch {
      if (Platform.OS === 'web') endPicker();
      if (mounted.current) setError('Could not open the photo library. You can still save this expense without a photo.');
    } finally {
      if (Platform.OS !== 'web') endPicker();
    }
  }

  return (
    <View style={styles.section}>
      <Text accessibilityRole="header" style={[styles.title, { color: theme.text }]}>Receipt (Optional)</Text>
      <Text style={[styles.message, { color: theme.muted }]}>Attach a receipt to keep a record of your purchase.</Text>
      <Text style={[styles.note, { color: theme.muted }]}>Receipt saving is not available yet.</Text>
      <View style={styles.buttons}>
        <Pressable accessibilityRole="button" accessibilityLabel="Take receipt photo"
          accessibilityState={{ disabled: busy }} disabled={busy} onPress={() => void takePhoto()}
          style={({ pressed }) => [styles.button, { backgroundColor: theme.card, borderColor: theme.border }, (pressed || busy) && styles.pressed]}>
          <SymbolView name={{ ios: 'camera', android: 'photo_camera', web: 'photo_camera' }} size={FontSize.title} tintColor={theme.text} accessible={false} />
          <Text style={[styles.buttonLabel, { color: theme.text }]}>Take Photo</Text>
        </Pressable>
        <Pressable accessibilityRole="button" accessibilityLabel="Choose receipt photo from gallery"
          accessibilityState={{ disabled: busy }} disabled={busy} onPress={() => void chooseFromGallery()}
          style={({ pressed }) => [styles.button, { backgroundColor: theme.card, borderColor: theme.border }, (pressed || busy) && styles.pressed]}>
          <SymbolView name={{ ios: 'photo', android: 'image', web: 'image' }} size={FontSize.title} tintColor={theme.text} accessible={false} />
          <Text style={[styles.buttonLabel, { color: theme.text }]}>Choose from Gallery</Text>
        </Pressable>
      </View>
      {error ? <Text accessibilityRole="alert" accessibilityLiveRegion="polite" style={[styles.note, { color: theme.danger }]}>{error}</Text> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  section: { gap: Spacing.sm },
  title: { fontSize: FontSize.body, fontWeight: '600' },
  message: { fontSize: FontSize.body },
  note: { fontSize: FontSize.small },
  buttons: { flexDirection: 'row', gap: Spacing.sm },
  button: { flex: 1, minWidth: 0, minHeight: 48, borderWidth: StyleSheet.hairlineWidth, borderRadius: Radius.md, padding: Spacing.sm, alignItems: 'center', justifyContent: 'center', gap: Spacing.xs },
  buttonLabel: { fontSize: FontSize.small, fontWeight: '600', textAlign: 'center' },
  pressed: { opacity: 0.6 },
});
