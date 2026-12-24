import { useWindowDimensions, Image, ImageBackground, Pressable, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { C } from '@/components/ui';
import { GoogleLoginButton } from '@/components/google-login-button';

export function WelcomeScreen({ onContinue }: { onContinue: () => void }) {
  const { width } = useWindowDimensions();
  const logoSize = Math.min(width * 0.7, 300);

  return <ImageBackground source={require('../../assets/images/splash-background.jpg')} resizeMode="cover" style={s.background}>
    <View style={s.shade} />
    <SafeAreaView style={s.safe} edges={['top', 'bottom']}>
      <View style={s.heading}>
        <Text style={s.kicker}>DOBRO DOŠLI U</Text>
        <Text style={s.title}>OK LJUBINJE BANKOM</Text>
      </View>
      <View style={s.center}>
        <Image source={require('../../assets/images/club-logo.png')} resizeMode="contain" style={{ width: logoSize, height: logoSize }} accessibilityLabel="Grb Odbojkaškog kluba Ljubinje" />
      </View>
      <View style={s.footer}>
        <Text style={s.caption}>Timovi · takmičenja · novosti kluba</Text>
        <GoogleLoginButton light />
        <Pressable onPress={onContinue} accessibilityRole="button" style={({ pressed }) => [s.button, pressed && s.pressed]}>
          <Text style={s.buttonText}>NASTAVI</Text>
          <Text style={s.arrow}>→</Text>
        </Pressable>
      </View>
    </SafeAreaView>
  </ImageBackground>;
}

const s = StyleSheet.create({
  background: { flex: 1, backgroundColor: C.ink },
  shade: { ...StyleSheet.absoluteFill, backgroundColor: 'rgba(5, 11, 31, 0.47)' },
  safe: { flex: 1, paddingHorizontal: 26 },
  heading: { alignItems: 'center', paddingTop: 28, gap: 7 },
  kicker: { color: 'rgba(255,255,255,0.78)', fontSize: 11, fontWeight: '700', letterSpacing: 3 },
  title: { color: 'white', fontSize: 21, fontWeight: '900', letterSpacing: 1.1, textAlign: 'center' },
  center: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  footer: { alignItems: 'center', paddingBottom: 18, gap: 18 },
  caption: { color: 'rgba(255,255,255,0.86)', fontSize: 13, fontWeight: '500' },
  button: { width: '100%', minHeight: 56, borderRadius: 16, backgroundColor: 'white', flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 12, shadowColor: '#000', shadowOffset: { width: 0, height: 5 }, shadowOpacity: 0.22, shadowRadius: 12, elevation: 5 },
  pressed: { opacity: 0.86, transform: [{ scale: 0.99 }] },
  buttonText: { color: C.green, fontSize: 14, fontWeight: '900', letterSpacing: 1.4 },
  arrow: { color: C.green, fontSize: 20, fontWeight: '700', marginTop: -2 },
});
