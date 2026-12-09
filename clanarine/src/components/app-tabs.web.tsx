import { NativeTabs } from 'expo-router/native-tabs';
import { Colors } from '@/constants/theme';

export default function WebAppTabs(){
  return <NativeTabs backgroundColor={Colors.light.background} indicatorColor={Colors.light.backgroundElement} labelStyle={{selected:{color:Colors.light.text}}}>
    <NativeTabs.Trigger name="index"><NativeTabs.Trigger.Label>Početna</NativeTabs.Trigger.Label><NativeTabs.Trigger.Icon sf="house.fill" md="home" /></NativeTabs.Trigger>
    <NativeTabs.Trigger name="members"><NativeTabs.Trigger.Label>Članovi</NativeTabs.Trigger.Label><NativeTabs.Trigger.Icon sf="person.3.fill" md="groups" /></NativeTabs.Trigger>
    <NativeTabs.Trigger name="payments"><NativeTabs.Trigger.Label>Uplate</NativeTabs.Trigger.Label><NativeTabs.Trigger.Icon sf="creditcard.fill" md="payments" /></NativeTabs.Trigger>
    <NativeTabs.Trigger name="trainings"><NativeTabs.Trigger.Label>Treninzi</NativeTabs.Trigger.Label><NativeTabs.Trigger.Icon sf="figure.run" md="fitness_center" /></NativeTabs.Trigger>
    <NativeTabs.Trigger name="reports"><NativeTabs.Trigger.Label>Izvještaji</NativeTabs.Trigger.Label><NativeTabs.Trigger.Icon sf="chart.bar.fill" md="bar_chart" /></NativeTabs.Trigger>
  </NativeTabs>;
}
