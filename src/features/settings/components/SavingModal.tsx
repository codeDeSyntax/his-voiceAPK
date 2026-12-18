// Lightweight save confirmation — does not block touches or cover the screen.
import React from "react";
import { View, Text } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { styles } from "../styles/settings";
import type { SavingModalProps } from "../types";

const SavingModal = ({ visible, theme }: SavingModalProps) => {
  if (!visible) return null;

  const pillBg = theme.colors.surfaceElevated;
  const pillBorder = theme.colors.border;
  const textColor = theme.colors.text;
  const iconColor = theme.colors.accent;

  return (
    <View style={styles.saveToast} pointerEvents="none">
      <View
        style={[
          styles.saveToastInner,
          {
            backgroundColor: pillBg,
            borderColor: pillBorder,
          },
        ]}
      >
        <Ionicons name="checkmark-circle" size={18} color={iconColor} />
        <Text style={[styles.saveToastText, { color: textColor }]}>Saved</Text>
      </View>
    </View>
  );
};

export default SavingModal;
