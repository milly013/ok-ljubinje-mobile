import { NativeTabs } from 'expo-router/native-tabs';
import { Colors } from '@/constants/theme';

export default function WebAppTabs(){
  return <NativeTabs backgroundColor={Colors.dark.background} indicatorColor={Colors.dark.backgroundElement} labelStyle={{selected:{color:'#FFFFFF'}}}>
    <NativeTabs.Trigger name="index"><NativeTabs.Trigger.Label>Početna</NativeTabs.Trigger.Label><NativeTabs.Trigger.Icon sf="house.fill" md="home" /></NativeTabs.Trigger>
    <NativeTabs.Trigger name="teams"><NativeTabs.Trigger.Label>Timovi</NativeTabs.Trigger.Label><NativeTabs.Trigger.Icon sf="person.3.fill" md="groups" /></NativeTabs.Trigger>
    <NativeTabs.Trigger name="competitions"><NativeTabs.Trigger.Label>Takmičenja</NativeTabs.Trigger.Label><NativeTabs.Trigger.Icon sf="trophy.fill" md="emoji_events" /></NativeTabs.Trigger>
    <NativeTabs.Trigger name="news"><NativeTabs.Trigger.Label>Novosti</NativeTabs.Trigger.Label><NativeTabs.Trigger.Icon sf="newspaper.fill" md="feed" /></NativeTabs.Trigger>
    <NativeTabs.Trigger name="club"><NativeTabs.Trigger.Label>Klub</NativeTabs.Trigger.Label><NativeTabs.Trigger.Icon sf="volleyball.fill" md="sports_volleyball" /></NativeTabs.Trigger>
  </NativeTabs>;
}
