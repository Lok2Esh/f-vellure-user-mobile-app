import React from 'react';
import { Tabs } from 'expo-router';
import { StyleSheet, Text } from 'react-native';
import { Home, CalendarDays, Compass, Heart, UserRound } from 'lucide-react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { colors, typography } from '../../constants/theme';

const inactive = colors.textSecondary;

export default function TabLayout() {
  const insets = useSafeAreaInsets();

  return (
    <Tabs
      screenOptions={{
        tabBarActiveTintColor: colors.primary,
        tabBarInactiveTintColor: inactive,
        headerShown: false,
        tabBarShowLabel: true,
        tabBarLabelPosition: 'below-icon',
        tabBarItemStyle: { paddingVertical: 3 },
        tabBarStyle: {
          backgroundColor: colors.surfaceCard,
          borderTopWidth: 1,
          borderTopColor: colors.borderLight,
          height: 67 + insets.bottom,
          paddingBottom: insets.bottom,
          paddingTop: 3,
          elevation: 12,
          shadowColor: colors.wineDark,
          shadowOffset: { width: 0, height: -4 },
          shadowOpacity: 0.08,
          shadowRadius: 12,
        },
      }}
    >
      <Tabs.Screen
        name="index"
        options={{
          title: 'Home', tabBarLabel: ({color}) => <Text style={[navigation.label, {color}]} numberOfLines={1}>Home</Text>,
          tabBarIcon: ({ color, size }) => <Home size={size - 3} color={color} strokeWidth={1.8} />,
        }}
      />
      <Tabs.Screen
        name="budget"
        options={{
          title: 'Plan', tabBarLabel: ({color}) => <Text style={[navigation.label, {color}]} numberOfLines={1}>Plan</Text>,
          tabBarIcon: ({ color, size }) => <CalendarDays size={size - 3} color={color} strokeWidth={1.8} />,
        }}
      />
      <Tabs.Screen
        name="vendors"
        options={{
          title: 'Vendors', tabBarLabel: ({color}) => <Text style={[navigation.label, {color}]} numberOfLines={1}>Vendors</Text>,
          tabBarIcon: ({ color, size }) => <Compass size={size - 3} color={color} strokeWidth={1.8} />,
        }}
      />
      <Tabs.Screen
        name="plans"
        options={{
          title: 'Saved', tabBarLabel: ({color}) => <Text style={[navigation.label, {color}]} numberOfLines={1}>Saved</Text>,
          tabBarIcon: ({ color, size }) => <Heart size={size - 3} color={color} strokeWidth={1.8} />,
        }}
      />
      <Tabs.Screen
        name="profile"
        options={{
          title: 'More', tabBarLabel: ({color}) => <Text style={[navigation.label, {color}]} numberOfLines={1}>More</Text>,
          tabBarIcon: ({ color, size }) => <UserRound size={size - 3} color={color} strokeWidth={1.8} />,
        }}
      />
      <Tabs.Screen
        name="two"
        options={{
          href: null,
        }}
      />
    </Tabs>
  );
}



const navigation = StyleSheet.create({label:{fontFamily:typography.medium,fontSize:11,lineHeight:16,textAlign:'center',paddingBottom:1}});
