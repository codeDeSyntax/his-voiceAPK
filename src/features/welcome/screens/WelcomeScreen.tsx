import React from "react";
import { Pressable, ScrollView, Text, View, useWindowDimensions } from "react-native";
import { MaterialCommunityIcons } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useAppContext } from "../../../providers/SermonProvider";
import WelcomeArt from "../components/WelcomeArt";
import WelcomeLibraryAction from "../components/WelcomeLibraryAction";
import { useWelcomeLibrary } from "../hooks/useWelcomeLibrary";
import { getWelcomePalette, welcomeStyles as styles } from "../styles";

const Welcome = () => {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { height } = useWindowDimensions();
  const { theme, settings, updateSettings } = useAppContext();
  const library = useWelcomeLibrary();
  const colors = getWelcomePalette(theme);
  const heroMinHeight = height < 740 ? 180 : 220;

  return (
    <View style={[styles.screen, { backgroundColor: colors.background }]}>
      {/* Monochrome bottom-right ribbon art */}
      <WelcomeArt theme={theme} />

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={[
          styles.scroll,
          { paddingTop: insets.top + 10, paddingBottom: Math.max(insets.bottom + 24, 32) },
        ]}
      >
        <View style={styles.frame}>
          <View style={styles.header}>
            <Text style={[styles.wordmark, { color: colors.ink }]}>HisVoice</Text>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel={theme.dark ? "Use light theme" : "Use dark theme"}
              onPress={() => updateSettings({ darkMode: !settings.darkMode })}
              style={({ pressed }) => [
                styles.themeButton,
                {
                  backgroundColor: pressed ? colors.surface : colors.surfaceElevated,
                  borderColor: colors.border,
                },
              ]}
            >
              <MaterialCommunityIcons
                name="theme-light-dark"
                size={20}
                color={colors.ink}
              />
            </Pressable>
          </View>

          <View style={[styles.hero, { minHeight: heroMinHeight }]}>
            <Text style={[styles.eyebrow, { color: colors.muted }]}>
              THE SERMONS OF
            </Text>
            <Text accessibilityRole="header" style={[styles.title, { color: colors.ink }]}>
              Robert{"\n"}Lambert Lee
            </Text>
          </View>

          <View style={styles.editorialFlow}>
            <View style={styles.quote}>
              <View style={[styles.quoteBody, { borderLeftColor: colors.border }]}>
                <Text style={[styles.quoteText, { color: colors.ink }]}>
                  And I saw another mighty angel come down from heaven, clothed with a cloud: and a rainbow was upon his head.
                </Text>
                <Text style={[styles.quoteReference, { color: colors.muted }]}>
                  REVELATION 10:1
                </Text>
              </View>
            </View>

            <WelcomeLibraryAction
              {...library}
              theme={theme}
              onOpen={() => router.replace("/sermons")}
            />
          </View>
        </View>
      </ScrollView>
    </View>
  );
};

export default Welcome;
