import React, { useCallback } from "react";
import { Pressable, StyleSheet, Vibration, View } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import type { BottomSheetControllerProps, ReaderToolbarButtonProps } from "../types";

const ToolbarButton = ({
  label,
  onPress,
  theme,
  active = false,
  children,
}: ReaderToolbarButtonProps) => {
  const handlePress = useCallback(() => {
    Vibration.vibrate(10);
    onPress();
  }, [onPress]);

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      onPress={handlePress}
      android_ripple={{ color: theme.colors.ripple, borderless: true }}
      style={({ pressed }) => [
        localStyles.button,
        {
          backgroundColor: active
            ? theme.colors.accent
            : pressed
              ? theme.colors.surfaceStrong
              : "transparent",
          transform: [{ scale: pressed ? 0.92 : 1 }],
        },
      ]}
    >
      {children}
    </Pressable>
  );
};

const BottomSheetController = React.memo(
  ({
    theme,
    onOpenSearch,
    onScrollToPrev,
    onScrollToNext,
    onBookmarkPress,
    onHighlightPress,
    onToggleTextSermons,
    showTextSermons = false,
    isVisible = true,
  }: BottomSheetControllerProps) => {
    const insets = useSafeAreaInsets();

    if (!isVisible) return null;

    const ink = theme.colors.ink;
    const muted = theme.colors.textMuted;
    const onAccent = theme.colors.onAccent;
    const separatorStyle = [
      localStyles.separator,
      { backgroundColor: theme.colors.divider },
    ];

    return (
      <View
        style={[
          localStyles.dock,
          {
            bottom: Math.max(insets.bottom + 10, 20),
            backgroundColor: theme.colors.surfaceElevated,
            borderColor: theme.colors.border,
            shadowColor: theme.colors.shadow,
          },
        ]}
      >
        <ToolbarButton
          label={showTextSermons ? "Close sermon list" : "Browse text sermons"}
          onPress={onToggleTextSermons}
          theme={theme}
          active={showTextSermons}
        >
          <Ionicons
            name={showTextSermons ? "book" : "book-outline"}
            size={19}
            color={showTextSermons ? onAccent : ink}
          />
        </ToolbarButton>

        <View style={separatorStyle} />

        <ToolbarButton
          label="Previous paragraph"
          onPress={onScrollToPrev}
          theme={theme}
        >
          <Ionicons name="chevron-up" size={20} color={muted} />
        </ToolbarButton>

        <ToolbarButton
          label="Next paragraph"
          onPress={onScrollToNext}
          theme={theme}
        >
          <Ionicons name="chevron-down" size={20} color={muted} />
        </ToolbarButton>

        <View style={separatorStyle} />

        <ToolbarButton
          label="Bookmark a paragraph"
          onPress={onBookmarkPress}
          theme={theme}
        >
          <Ionicons name="bookmark-outline" size={19} color={ink} />
        </ToolbarButton>

        <ToolbarButton
          label="Highlight a paragraph"
          onPress={onHighlightPress}
          theme={theme}
        >
          <Ionicons name="brush-outline" size={19} color={ink} />
        </ToolbarButton>

        <ToolbarButton
          label="Search this sermon"
          onPress={onOpenSearch}
          theme={theme}
        >
          <Ionicons name="search-outline" size={19} color={ink} />
        </ToolbarButton>
      </View>
    );
  },
);

BottomSheetController.displayName = "BottomSheetController";

const localStyles = StyleSheet.create({
  dock: {
    position: "absolute",
    left: 20,
    right: 20,
    height: 52,
    borderRadius: 999,
    borderWidth: StyleSheet.hairlineWidth,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 8,
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.14,
    shadowRadius: 18,
    elevation: 8,
    zIndex: 200,
  },
  button: {
    flex: 1,
    height: 38,
    borderRadius: 999,
    alignItems: "center",
    justifyContent: "center",
  },
  separator: {
    width: StyleSheet.hairlineWidth,
    height: 18,
    marginHorizontal: 2,
  },
});

export default BottomSheetController;
