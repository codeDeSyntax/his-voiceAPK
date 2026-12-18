import React, { useEffect, useState, useCallback } from "react";
import {
  View,
  Text,
  StyleSheet,
  Pressable,
  Modal,
  Animated,
  ScrollView,
  Easing,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Ionicons } from "@expo/vector-icons";
import { useRouter, type Href } from "expo-router";
import type {
  AppBarMenuProps,
  CountBadgeProps,
  IoniconName,
} from "./types";

const CountBadge = ({ count, theme }: CountBadgeProps) => {
  if (!count || count <= 0) return null;
  return (
    <View
      style={[
        styles.badge,
        {
          backgroundColor: theme.colors.surfaceStrong,
          borderColor: theme.colors.border,
        },
      ]}
    >
      <Text style={[styles.badgeText, { color: theme.colors.ink }]}>
        {count > 99 ? "99+" : count}
      </Text>
    </View>
  );
};

interface PrimaryNavItemProps {
  indexLabel: string;
  label: string;
  onPress: () => void;
  theme: AppBarMenuProps["theme"];
  badge?: number;
}

const PrimaryNavItem = ({
  indexLabel,
  label,
  onPress,
  theme,
  badge,
}: PrimaryNavItemProps) => (
  <Pressable
    accessibilityRole="menuitem"
    accessibilityLabel={badge ? `${label}, ${badge}` : label}
    onPress={onPress}
    android_ripple={{ color: theme.colors.ripple }}
    style={({ pressed }) => [
      styles.primaryRow,
      pressed && { opacity: 0.55, transform: [{ translateX: 6 }] },
    ]}
  >
    <Text style={[styles.indexLabel, { color: theme.colors.textFaint }]}>
      {indexLabel}
    </Text>
    <View style={styles.primaryLabelRow}>
      <Text style={[styles.primaryLabel, { color: theme.colors.ink }]} numberOfLines={1}>
        {label}
      </Text>
      {badge != null && badge > 0 ? <CountBadge count={badge} theme={theme} /> : null}
    </View>
    <Ionicons
      name="arrow-forward"
      size={20}
      color={theme.colors.textFaint}
      style={styles.primaryArrow}
    />
  </Pressable>
);

interface SecondaryNavItemProps {
  label: string;
  icon: IoniconName;
  onPress: () => void;
  theme: AppBarMenuProps["theme"];
}

const SecondaryNavItem = ({
  label,
  icon,
  onPress,
  theme,
}: SecondaryNavItemProps) => (
  <Pressable
    accessibilityRole="menuitem"
    accessibilityLabel={label}
    onPress={onPress}
    android_ripple={{ color: theme.colors.ripple }}
    style={({ pressed }) => [
      styles.secondaryRow,
      { backgroundColor: pressed ? theme.colors.surface : "transparent" },
    ]}
  >
    <Ionicons name={icon} size={19} color={theme.colors.textMuted} />
    <Text style={[styles.secondaryLabel, { color: theme.colors.text }]}>
      {label}
    </Text>
  </Pressable>
);

const AppBarMenu = ({
  visible,
  onClose,
  theme,
  bookmarkCount = 0,
  recentCount = 0,
}: AppBarMenuProps) => {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const [modalVisible, setModalVisible] = useState(false);
  const anim = useState(() => new Animated.Value(0))[0];

  useEffect(() => {
    if (visible && !modalVisible) {
      const openTimer = setTimeout(() => {
        setModalVisible(true);
      }, 0);
      return () => clearTimeout(openTimer);
    }

    if (!modalVisible) return;

    const animation = Animated.timing(anim, {
      toValue: visible ? 1 : 0,
      duration: visible ? 210 : 150,
      easing: visible ? Easing.out(Easing.cubic) : Easing.in(Easing.cubic),
      useNativeDriver: true,
    });

    animation.start(({ finished }) => {
      if (finished && !visible) setModalVisible(false);
    });

    return () => animation.stop();
  }, [visible, modalVisible, anim]);

  const go = useCallback(
    (screen: Href) => {
      onClose();
      router.navigate(screen);
    },
    [onClose, router],
  );

  if (!modalVisible) return null;

  const translateY = anim.interpolate({
    inputRange: [0, 1],
    outputRange: [18, 0],
  });

  return (
    <Modal
      visible={modalVisible}
      transparent
      animationType="none"
      onRequestClose={onClose}
      statusBarTranslucent
      navigationBarTranslucent
    >
      <Animated.View
        accessibilityViewIsModal
        style={[
          styles.overlay,
          {
            backgroundColor: theme.colors.background,
            opacity: anim,
          },
        ]}
      >
        {/* Top bar */}
        <View style={[styles.topBar, { paddingTop: insets.top + 8 }]}>
          <View>
            <Text style={[styles.eyebrow, { color: theme.colors.textFaint }]}>
              NAVIGATION
            </Text>
            <Text style={[styles.brand, { color: theme.colors.ink }]}>
              HisVoice
            </Text>
          </View>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Close navigation menu"
            onPress={onClose}
            style={({ pressed }) => [
              styles.closeButton,
              {
                backgroundColor: pressed
                  ? theme.colors.surfaceStrong
                  : theme.colors.surface,
                borderColor: theme.colors.border,
              },
            ]}
          >
            <Ionicons name="close" size={22} color={theme.colors.ink} />
          </Pressable>
        </View>

        <ScrollView
          bounces={false}
          showsVerticalScrollIndicator={false}
          contentContainerStyle={[
            styles.scrollContent,
            { paddingBottom: Math.max(insets.bottom + 20, 28) },
          ]}
        >
          <Animated.View
            style={[styles.navBody, { transform: [{ translateY }] }]}
          >
            {/* Primary huge editorial links */}
            <View style={styles.primaryGroup}>
              <PrimaryNavItem
                indexLabel="01"
                label="Home"
                onPress={() => go("/")}
                theme={theme}
              />
              <PrimaryNavItem
                indexLabel="02"
                label="Search"
                onPress={() => go("/search")}
                theme={theme}
              />
              <PrimaryNavItem
                indexLabel="03"
                label="Bookmarks"
                onPress={() => go("/bookmarks")}
                theme={theme}
                badge={bookmarkCount}
              />
              <PrimaryNavItem
                indexLabel="04"
                label="Recents"
                onPress={() => go("/recents")}
                theme={theme}
                badge={recentCount}
              />
            </View>

            <View
              style={[
                styles.divider,
                { backgroundColor: theme.colors.divider },
              ]}
            />

            {/* Secondary links */}
            <View style={styles.secondaryGroup}>
              <SecondaryNavItem
                icon="information-circle-outline"
                label="About"
                onPress={() => go("/about")}
                theme={theme}
              />
              <SecondaryNavItem
                icon="settings-outline"
                label="Settings"
                onPress={() => go("/settings")}
                theme={theme}
              />
            </View>
          </Animated.View>

          {/* <Text style={[styles.footerNote, { color: theme.colors.textFaint }]}>
            THE SERMONS OF ROBERT LAMBERT LEE
          </Text> */}
        </ScrollView>
      </Animated.View>
    </Modal>
  );
};

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
  },
  topBar: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 24,
    paddingBottom: 12,
  },
  eyebrow: {
    fontFamily: "ZillaSlab-SemiBold",
    fontSize: 10,
    letterSpacing: 2.2,
  },
  brand: {
    fontFamily: "Philosopher",
    fontSize: 22,
    letterSpacing: -0.4,
    marginTop: 2,
  },
  closeButton: {
    width: 44,
    height: 44,
    borderRadius: 22,
    borderWidth: StyleSheet.hairlineWidth,
    alignItems: "center",
    justifyContent: "center",
  },
  scrollContent: {
    flexGrow: 1,
    justifyContent: "space-between",
    paddingHorizontal: 24,
    paddingTop: 24,
  },
  navBody: {
    flexGrow: 1,
    justifyContent: "center",
  },
  primaryGroup: {
    gap: 6,
  },
  primaryRow: {
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: 12,
    gap: 14,
  },
  indexLabel: {
    fontFamily: "ZillaSlab-SemiBold",
    fontSize: 12,
    letterSpacing: 1,
    fontVariant: ["tabular-nums"],
    width: 24,
  },
  primaryLabelRow: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    minWidth: 0,
  },
  primaryLabel: {
    fontFamily: "Philosopher",
    fontSize: 36,
    lineHeight: 42,
    letterSpacing: -0.6,
    flexShrink: 1,
  },
  primaryArrow: {
    opacity: 0.7,
  },
  badge: {
    borderRadius: 999,
    borderWidth: StyleSheet.hairlineWidth,
    minWidth: 26,
    height: 24,
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: 9,
  },
  badgeText: {
    fontFamily: "ZillaSlab-SemiBold",
    fontSize: 12,
    letterSpacing: 0.2,
  },
  divider: {
    height: StyleSheet.hairlineWidth,
    marginVertical: 24,
  },
  secondaryGroup: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 10,
  },
  secondaryRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 9,
    paddingVertical: 10,
    paddingHorizontal: 14,
    borderRadius: 12,
  },
  secondaryLabel: {
    fontFamily: "ZillaSlab-SemiBold",
    fontSize: 16,
    letterSpacing: 0.2,
  },
  footerNote: {
    fontFamily: "ZillaSlab-SemiBold",
    fontSize: 10,
    letterSpacing: 2,
    marginTop: 28,
  },
});

export default AppBarMenu;
