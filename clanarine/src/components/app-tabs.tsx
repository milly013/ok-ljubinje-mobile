import { Tabs } from 'expo-router';
import { Image, Text } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { FrameSizeProvider } from 'expo-router/build/react-navigation/elements/useFrameSize.js';

export default function AppTabs() {
  return <Tabs screenOptions={{
    tabBarActiveTintColor: '#FFFFFF',
    headerShown: false,
    tabBarStyle: { backgroundColor: '#061A3A',
      
      overflow: 'visible' },
  }}>
    <Tabs.Screen name="competitions" options={{ title: 'Takmičenja',
      tabBarIcon:({ color, size}) => (
        <Ionicons name="trophy" 
          size={size} color={color}  />
      ),
     }} />

    <Tabs.Screen name="teams" 
    options={{ title: 'Timovi', 
    tabBarIcon:({ color, size}) => (
    <Ionicons name="people" 
      size={size} color={color}  />
      ), 
    }} />
    <Tabs.Screen name="index" options={{ title: "",
      tabBarIcon: () => (
        <Image source={require('../../assets/images/headerLogo.png')}
          resizeMode="contain"
          style={{ width: 58, height: 58,
            transform: [{ translateY: -12 }] }} />
      ),
    }} />
    <Tabs.Screen name="news" options={{ title: 'Novosti',
      tabBarIcon:({ color, size}) => (
        <Ionicons name="newspaper" 
          size={size} color={color}  />
      ),  
     }} />
    <Tabs.Screen name="club" options={{ title: 'Klub',
      tabBarIcon:({ color, size}) => (
        <Ionicons name="information-circle" 
          size={size} color={color}  />
      ),
     }} />
  </Tabs>;
}