import React from 'react';
import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { Colors } from '@/constants/theme';
import { AuthProvider } from '@/context/AuthContext';
import { StyleCircleStoreProvider } from '@/context/StyleCircleStoreContext';

export default function RootLayout() {
  return (
    <SafeAreaProvider>
      <AuthProvider>
        <StyleCircleStoreProvider>
          <StatusBar style="dark" />
          <Stack
            screenOptions={{
              headerShown: false,
              contentStyle: { backgroundColor: Colors.warmIvory },
              animation: 'fade_from_bottom',
            }}
          >
            <Stack.Screen name="index" />
            <Stack.Screen name="get-started" />
            <Stack.Screen name="login" />
            <Stack.Screen name="signup" />
            <Stack.Screen name="forgot-password" />
            <Stack.Screen name="reset-password" />
            <Stack.Screen name="verify-email" />
            <Stack.Screen name="onboarding" />
            <Stack.Screen name="home" />
            <Stack.Screen name="(tabs)" />
            <Stack.Screen name="search" />
            <Stack.Screen name="drafts" />
            <Stack.Screen name="post/[id]" />
            <Stack.Screen name="wardrobe/add" />
            <Stack.Screen name="wardrobe/[id]" />
            <Stack.Screen name="ai-studio" />
            <Stack.Screen name="outfits/[id]" />
            <Stack.Screen name="profile/edit" />
            <Stack.Screen name="profile/[username]" />
            <Stack.Screen name="notifications" />
            <Stack.Screen name="messages" />
            <Stack.Screen name="communities" />
            <Stack.Screen name="challenges" />
            <Stack.Screen name="saved" />
            <Stack.Screen name="settings" />
          </Stack>
        </StyleCircleStoreProvider>
      </AuthProvider>
    </SafeAreaProvider>
  );
}
