import * as Google from 'expo-auth-session/providers/google';
import * as WebBrowser from 'expo-web-browser';
import { GoogleAuthProvider, onAuthStateChanged, signInWithCredential, signOut, type User } from 'firebase/auth';
import { useEffect, useState } from 'react';
import { Platform, Pressable, StyleSheet, Text, View } from 'react-native';
import { auth } from '@/lib/firebase';
import { C } from '@/components/ui';

WebBrowser.maybeCompleteAuthSession();
const webClientId = '386730587119-v3gqf4cf60cet6fpjfm8469scpb8mk48.apps.googleusercontent.com';
const androidClientId = process.env.EXPO_PUBLIC_GOOGLE_ANDROID_CLIENT_ID;

export function GoogleLoginButton({ light = false }: { light?: boolean }) {
  const [user, setUser] = useState<User | null>(auth.currentUser);
  const [message, setMessage] = useState('');
  const [request, response, promptAsync] = Google.useIdTokenAuthRequest({
    webClientId,
    androidClientId: androidClientId || webClientId,
  });

  useEffect(() => onAuthStateChanged(auth, setUser), []);
  useEffect(() => {
    const idToken = response?.type === 'success' ? response.params.id_token : undefined;
    if (idToken) void signInWithCredential(auth, GoogleAuthProvider.credential(idToken)).catch(() => setMessage('Google prijava nije uspjela. Pokušajte ponovo.'));
  }, [response]);

  const onPress = async () => {
    setMessage('');
    if (Platform.OS === 'android' && !androidClientId) {
      setMessage('Za Android prijavu potreban je poseban Android OAuth Client ID.');
      return;
    }
    try {
      const result = await promptAsync();
      if (result.type === 'error') setMessage('Google prijava nije uspjela. Pokušajte ponovo.');
    } catch {
      setMessage('Google prijava nije uspjela. Pokušajte ponovo.');
    }
  };

  return <View style={s.wrap}>
    <Pressable accessibilityRole="button" disabled={!request} onPress={() => user ? void signOut(auth) : void onPress()} style={({ pressed }) => [s.button, light && s.lightButton, pressed && s.pressed]}>
      <Text style={[s.g, light && s.green]}>G</Text>
      <Text style={[s.label, light && s.green]}>{user ? `Odjavi se · ${user.displayName || user.email || 'Google nalog'}` : request ? 'Nastavi sa Google' : 'Priprema prijave…'}</Text>
    </Pressable>
    {message ? <Text style={[s.message, light && { color: 'rgba(255,255,255,0.9)' }]}>{message}</Text> : null}
  </View>;
}

const s = StyleSheet.create({
  wrap: { width: '100%', alignItems: 'center', gap: 8 },
  button: { width: '100%', minHeight: 52, borderRadius: 15, backgroundColor: '#fff', borderWidth: 1, borderColor: '#E1E5E9', flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 11, paddingHorizontal: 14 },
  lightButton: { backgroundColor: 'rgba(255,255,255,0.14)', borderColor: 'rgba(255,255,255,0.55)' },
  g: { fontSize: 19, fontWeight: '900', color: '#4285F4' },
  green: { color: '#fff' },
  label: { color: C.ink, fontSize: 14, fontWeight: '700' },
  pressed: { opacity: 0.82 },
  message: { color: C.red, fontSize: 12, textAlign: 'center', lineHeight: 17 },
});
