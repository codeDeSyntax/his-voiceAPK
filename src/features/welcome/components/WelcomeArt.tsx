import React from "react";
import { StyleSheet, View } from "react-native";
import { LinearGradient } from "expo-linear-gradient";
import type { AppTheme } from "@/shared/theme/types";

interface WelcomeArtProps {
  theme: AppTheme;
}

const WelcomeArt = React.memo(({ theme }: WelcomeArtProps) => {
  const dark = theme.dark;

  const washTop = dark ? "rgba(255,255,255,0.035)" : "rgba(17,17,17,0.025)";
  const washBottom = dark ? "rgba(255,255,255,0.06)" : "rgba(17,17,17,0.045)";
  const ribbonStroke = dark
    ? "rgba(255, 255, 255, 0.085)"
    : "rgba(17, 17, 17, 0.075)";
  const ribbonFill = dark
    ? "rgba(255, 255, 255, 0.025)"
    : "rgba(17, 17, 17, 0.02)";

  return (
    <View pointerEvents="none" style={styles.container}>
      {/* Subtle ambient background wash */}
      <LinearGradient
        colors={[washTop, "transparent", washBottom]}
        locations={[0, 0.5, 1]}
        start={{ x: 0.2, y: 0 }}
        end={{ x: 0.9, y: 1 }}
        style={StyleSheet.absoluteFill}
      />

      {/* Oversized bottom-right sweeping ribbon loops */}
      <View style={styles.ribbonCluster}>
        <View
          style={[
            styles.ribbonLoopUpper,
            {
              borderColor: ribbonStroke,
              backgroundColor: ribbonFill,
            },
          ]}
        />
        <View
          style={[
            styles.ribbonLoopLower,
            {
              borderColor: ribbonStroke,
              backgroundColor: theme.colors.background,
            },
          ]}
        />
      </View>
    </View>
  );
});

WelcomeArt.displayName = "WelcomeArt";

const styles = StyleSheet.create({
  container: {
    ...StyleSheet.absoluteFill,
    overflow: "hidden",
  },
  ribbonCluster: {
    position: "absolute",
    right: -110,
    bottom: -95,
    width: 390,
    height: 360,
    transform: [{ rotate: "-28deg" }],
  },
  ribbonLoopUpper: {
    position: "absolute",
    top: 12,
    left: 48,
    width: 330,
    height: 156,
    borderRadius: 78,
    borderWidth: 28,
  },
  ribbonLoopLower: {
    position: "absolute",
    top: 126,
    left: 0,
    width: 350,
    height: 156,
    borderRadius: 78,
    borderWidth: 28,
  },
});

export default WelcomeArt;
