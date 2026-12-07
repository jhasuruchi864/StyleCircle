import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { Colors, Typography } from '@/constants/theme';

interface IconColorProps {
  color?: string;
}

/**
 * Minimal left arrow crafted in pure React Native primitives for zero icon-pack dependency.
 */
export function BackArrowIcon({ color = Colors.deepCharcoal }: IconColorProps) {
  return (
    <View style={styles.arrowWrap} accessible={false}>
      <View style={[styles.arrowHead, { borderColor: color }]} />
      <View style={[styles.arrowStem, { backgroundColor: color }]} />
    </View>
  );
}

interface EyeToggleIconProps extends IconColorProps {
  visible: boolean;
}

/**
 * Minimal editorial eye / crossed-eye icon for password visibility toggles.
 */
export function EyeToggleIcon({
  visible,
  color = Colors.charcoalMuted,
}: EyeToggleIconProps) {
  return (
    <View style={styles.eyeWrap} accessible={false}>
      <View style={[styles.eyeOuter, { borderColor: color }]}>
        <View
          style={[
            styles.eyePupil,
            { backgroundColor: color, opacity: visible ? 1 : 0.45 },
          ]}
        />
      </View>
      {!visible && (
        <View style={[styles.eyeSlash, { backgroundColor: color }]} />
      )}
    </View>
  );
}

/**
 * Crisp geometric checkmark for checkboxes and success banners.
 */
export function CheckmarkIcon({ color = Colors.warmIvory }: IconColorProps) {
  return (
    <View style={styles.checkWrap} accessible={false}>
      <View style={[styles.checkShape, { borderColor: color }]} />
    </View>
  );
}

/**
 * Refined Google "G" emblem badge for the social authentication button.
 */
export function GoogleMark() {
  return (
    <View style={styles.googleBadge} accessible={false}>
      <View style={styles.googleRingTop} />
      <View style={styles.googleRingBottom} />
      <Text style={styles.googleLetter} allowFontScaling={false}>
        G
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  arrowWrap: {
    width: 18,
    height: 18,
    justifyContent: 'center',
    alignItems: 'center',
  },
  arrowHead: {
    position: 'absolute',
    left: 3,
    width: 8,
    height: 8,
    borderLeftWidth: 1.8,
    borderBottomWidth: 1.8,
    transform: [{ rotate: '45deg' }],
  },
  arrowStem: {
    width: 12,
    height: 1.8,
    borderRadius: 1,
    marginLeft: 2,
  },
  eyeWrap: {
    width: 22,
    height: 18,
    alignItems: 'center',
    justifyContent: 'center',
  },
  eyeOuter: {
    width: 19,
    height: 12,
    borderRadius: 10,
    borderWidth: 1.6,
    alignItems: 'center',
    justifyContent: 'center',
  },
  eyePupil: {
    width: 5,
    height: 5,
    borderRadius: 2.5,
  },
  eyeSlash: {
    position: 'absolute',
    width: 20,
    height: 1.7,
    borderRadius: 1,
    transform: [{ rotate: '-35deg' }],
  },
  checkWrap: {
    width: 13,
    height: 11,
    alignItems: 'center',
    justifyContent: 'center',
  },
  checkShape: {
    width: 9,
    height: 5,
    borderLeftWidth: 2,
    borderBottomWidth: 2,
    marginTop: -2,
    transform: [{ rotate: '-45deg' }],
  },
  googleBadge: {
    width: 24,
    height: 24,
    borderRadius: 12,
    backgroundColor: Colors.warmIvory,
    borderWidth: 1,
    borderColor: Colors.champagneBorder,
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
  },
  googleRingTop: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    height: 2,
    backgroundColor: '#EA4335',
    opacity: 0.75,
  },
  googleRingBottom: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    height: 2,
    backgroundColor: '#34A853',
    opacity: 0.75,
  },
  googleLetter: {
    fontFamily: Typography.serifFamily,
    fontSize: 13.5,
    fontWeight: '700',
    color: Colors.deepCharcoal,
    lineHeight: 16,
  },
});
