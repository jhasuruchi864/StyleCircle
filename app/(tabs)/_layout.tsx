import React from 'react';
import { useWindowDimensions } from 'react-native';
import { Tabs } from 'expo-router';
import {
  CreateNavIcon,
  ExploreNavIcon,
  HomeNavIcon,
  ProfileNavIcon,
  WardrobeNavIcon,
} from '@/components/ui/NavIcons';
import { Colors, Typography } from '@/constants/theme';

export default function TabsLayout() {
  const { width } = useWindowDimensions();
  const isDesktopOrTablet = width >= 768;

  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: Colors.deepCharcoal,
        tabBarInactiveTintColor: Colors.charcoalSubtle,
        tabBarStyle: isDesktopOrTablet
          ? { display: 'none' }
          : {
              backgroundColor: Colors.white,
              borderTopColor: Colors.blushBorder,
              borderTopWidth: 1,
              height: 64,
              paddingTop: 6,
              paddingBottom: 8,
            },
        tabBarLabelStyle: {
          fontFamily: Typography.sansMediumFamily,
          fontSize: 11,
          fontWeight: '600',
        },
      }}
    >
      <Tabs.Screen
        name="feed"
        options={{
          title: 'Home',
          tabBarIcon: ({ color, focused }) => (
            <HomeNavIcon color={color} focused={focused} />
          ),
        }}
      />
      <Tabs.Screen
        name="explore"
        options={{
          title: 'Explore',
          tabBarIcon: ({ color, focused }) => (
            <ExploreNavIcon color={color} focused={focused} />
          ),
        }}
      />
      <Tabs.Screen
        name="create"
        options={{
          title: 'Create',
          tabBarIcon: ({ color, focused }) => (
            <CreateNavIcon color={color} focused={focused} />
          ),
        }}
      />
      <Tabs.Screen
        name="wardrobe"
        options={{
          title: 'Wardrobe',
          tabBarIcon: ({ color, focused }) => (
            <WardrobeNavIcon color={color} focused={focused} />
          ),
        }}
      />
      <Tabs.Screen
        name="profile"
        options={{
          title: 'Profile',
          tabBarIcon: ({ color, focused }) => (
            <ProfileNavIcon color={color} focused={focused} />
          ),
        }}
      />
    </Tabs>
  );
}
