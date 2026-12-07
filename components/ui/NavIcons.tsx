import React from 'react';
import { ColorValue, StyleSheet, View } from 'react-native';
import { Colors } from '@/constants/theme';

interface NavIconProps {
  color?: ColorValue;
  focused?: boolean;
}

export function HomeNavIcon({
  color = Colors.deepCharcoal,
  focused = false,
}: NavIconProps) {
  return (
    <View style={styles.box} accessible={false}>
      <View
        style={[
          styles.homeRoof,
          { borderBottomColor: color },
        ]}
      />
      <View
        style={[
          styles.homeBody,
          {
            borderColor: color,
            backgroundColor: focused ? color : 'transparent',
          },
        ]}
      />
    </View>
  );
}

export function ExploreNavIcon({
  color = Colors.deepCharcoal,
  focused = false,
}: NavIconProps) {
  return (
    <View style={styles.box} accessible={false}>
      <View
        style={[
          styles.exploreCircle,
          {
            borderColor: color,
            backgroundColor: focused ? Colors.softBlush : 'transparent',
          },
        ]}
      >
        <View style={[styles.exploreNeedle, { backgroundColor: color }]} />
      </View>
      <View style={[styles.exploreHandle, { backgroundColor: color }]} />
    </View>
  );
}

export function CreateNavIcon({
  color = Colors.deepCharcoal,
  focused = false,
}: NavIconProps) {
  return (
    <View
      style={[
        styles.createFrame,
        {
          borderColor: color,
          backgroundColor: focused ? color : 'transparent',
        },
      ]}
      accessible={false}
    >
      <View
        style={[
          styles.plusH,
          { backgroundColor: focused ? Colors.warmIvory : color },
        ]}
      />
      <View
        style={[
          styles.plusV,
          { backgroundColor: focused ? Colors.warmIvory : color },
        ]}
      />
    </View>
  );
}

export function WardrobeNavIcon({
  color = Colors.deepCharcoal,
  focused = false,
}: NavIconProps) {
  return (
    <View style={styles.box} accessible={false}>
      <View style={[styles.hangerHook, { borderColor: color }]} />
      <View
        style={[
          styles.hangerBody,
          {
            borderColor: color,
            backgroundColor: focused ? Colors.softBlush : 'transparent',
          },
        ]}
      />
    </View>
  );
}

export function ProfileNavIcon({
  color = Colors.deepCharcoal,
  focused = false,
}: NavIconProps) {
  return (
    <View style={styles.box} accessible={false}>
      <View
        style={[
          styles.profileHead,
          {
            borderColor: color,
            backgroundColor: focused ? color : 'transparent',
          },
        ]}
      />
      <View
        style={[
          styles.profileShoulders,
          {
            borderColor: color,
            backgroundColor: focused ? color : 'transparent',
          },
        ]}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  box: {
    width: 22,
    height: 22,
    alignItems: 'center',
    justifyContent: 'center',
  },
  homeRoof: {
    width: 0,
    height: 0,
    borderLeftWidth: 9,
    borderRightWidth: 9,
    borderBottomWidth: 7,
    borderLeftColor: 'transparent',
    borderRightColor: 'transparent',
  },
  homeBody: {
    width: 13,
    height: 9,
    borderWidth: 1.7,
    borderTopWidth: 0,
    borderBottomLeftRadius: 2,
    borderBottomRightRadius: 2,
  },
  exploreCircle: {
    width: 15,
    height: 15,
    borderRadius: 7.5,
    borderWidth: 1.8,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 3,
    marginBottom: 3,
  },
  exploreNeedle: {
    width: 4,
    height: 4,
    borderRadius: 2,
  },
  exploreHandle: {
    position: 'absolute',
    right: 2,
    bottom: 2,
    width: 6,
    height: 2,
    borderRadius: 1,
    transform: [{ rotate: '45deg' }],
  },
  createFrame: {
    width: 22,
    height: 22,
    borderRadius: 7,
    borderWidth: 1.8,
    alignItems: 'center',
    justifyContent: 'center',
  },
  plusH: {
    width: 10,
    height: 1.8,
    borderRadius: 1,
  },
  plusV: {
    position: 'absolute',
    width: 1.8,
    height: 10,
    borderRadius: 1,
  },
  hangerHook: {
    width: 6,
    height: 5,
    borderTopWidth: 1.7,
    borderLeftWidth: 1.7,
    borderRightWidth: 1.7,
    borderTopLeftRadius: 4,
    borderTopRightRadius: 4,
    marginBottom: -1,
  },
  hangerBody: {
    width: 18,
    height: 10,
    borderWidth: 1.7,
    borderTopLeftRadius: 8,
    borderTopRightRadius: 8,
    borderBottomLeftRadius: 3,
    borderBottomRightRadius: 3,
  },
  profileHead: {
    width: 8,
    height: 8,
    borderRadius: 4,
    borderWidth: 1.7,
    marginBottom: 2,
  },
  profileShoulders: {
    width: 15,
    height: 7,
    borderTopLeftRadius: 7,
    borderTopRightRadius: 7,
    borderWidth: 1.7,
    borderBottomWidth: 0,
  },
});
