import React, { useState } from "react";
import {
  View,
  Text,
  Linking,
  TouchableOpacity,
  ScrollView,
  Image,
  SafeAreaView,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import Animated, {
  FadeInDown,
  FadeInUp,
} from "react-native-reanimated";
import { useAppContext } from "../../../providers/SermonProvider";
import { useRouter } from "expo-router";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import DraggableFloatingButton from "../../../shared/components/FloatButton";
import type { AboutCardProps, AboutIconName } from "../types";

const ModernCard = ({ icon, title, subtitle, children, onPress, delay = 0 }: AboutCardProps) => {
  const { theme } = useAppContext();
  const [pressed, setPressed] = useState(false);

  return (
    <Animated.View entering={FadeInDown.delay(delay).duration(600)}>
      <TouchableOpacity
        onPress={onPress}
        onPressIn={onPress ? () => setPressed(true) : undefined}
        onPressOut={onPress ? () => setPressed(false) : undefined}
        activeOpacity={1}
        disabled={!onPress}
        style={{
          paddingVertical: 20,
          paddingHorizontal: 4,
          borderBottomWidth: 1,
          borderBottomColor: theme.dark
            ? "rgba(255, 255, 255, 0.05)"
            : "rgba(0, 0, 0, 0.05)",
          opacity: pressed ? 0.7 : 1,
        }}
      >
        {/* Card Header */}
        <View
          style={{
            flexDirection: "row",
            alignItems: "center",
            marginBottom: subtitle || children ? 12 : 0,
          }}
        >
          <Ionicons
            name={icon}
            size={28}
            color={theme.colors.text}
            style={{ marginRight: 16 }}
          />

          <View style={{ flex: 1 }}>
            <Text
              style={{
                fontSize: 18,
                fontWeight: "600",
                fontFamily: "ZillaSlab",
                color: theme.colors.text,
                letterSpacing: 0.3,
              }}
            >
              {title}
            </Text>
            {subtitle && (
              <Text
                style={{
                  fontSize: 14,
                  color: theme.colors.text + "60",
                  marginTop: 4,
                  fontFamily: "ZillaSlab",
                }}
              >
                {subtitle}
              </Text>
            )}
          </View>

          {onPress && (
            <Ionicons
              name="chevron-forward"
              size={22}
              color={theme.colors.text + "40"}
            />
          )}
        </View>

        {children}
      </TouchableOpacity>
    </Animated.View>
  );
};

function About() {
  const { theme } = useAppContext();
  const navigation = useRouter();
  const insets = useSafeAreaInsets();

  const handleLinkPress = (url: string) => {
    Linking.openURL(url);
  };

return (
    <View
      style={{
        flex: 1,
        backgroundColor: theme.colors.background,
      }}
    >
      <SafeAreaView style={{ flex: 1 }}>
        {/* Modern Header */}
        <Animated.View
          entering={FadeInUp.duration(600)}
          style={{
            flexDirection: "row",
            alignItems: "center",
            paddingHorizontal: 20,
            paddingTop: insets.top + 8,
            paddingBottom: 16,
            borderBottomWidth: 1,
            borderBottomColor: theme.dark
              ? "rgba(255, 255, 255, 0.05)"
              : "rgba(0, 0, 0, 0.05)",
          }}
        >
          <TouchableOpacity
            onPress={() => {
              if (navigation.canGoBack()) {
                navigation.back();
              } else {
                navigation.navigate("/sermons");
              }
            }}
            style={{
              marginRight: 16,
            }}
          >
            <Ionicons name="chevron-back" size={28} color={theme.colors.text} />
          </TouchableOpacity>

          <Text
            style={{
              fontSize: 20,
              fontWeight: "600",
              fontFamily: "ZillaSlab",
              color: theme.colors.text,
              flex: 1,
            }}
          >
            About
          </Text>
        </Animated.View>

        <ScrollView
          style={{ flex: 1 }}
          contentContainerStyle={{ padding: 20 }}
          showsVerticalScrollIndicator={false}
        >
          {/* About Card */}
          <ModernCard   
            icon="information-circle-outline"
            title="About the App"
            delay={200}
            cardId="about"
          >
            <Text
              style={{
                fontSize: 16,
                lineHeight: 24,
                color: theme.colors.text,
                fontFamily: "ZillaSlab",
                letterSpacing: 0.2,
              }}
            >
              Welcome to{" "}
              <Text
                style={{
                  fontWeight: "700",
                  color: theme.colors.accent,
                }}
              >
                His Voice
              </Text>
              . This app contains audio sermons and transcribed sermons of the
              Prophet Robert Lambert Lee. A sermon may have both audio and text
              versions.
            </Text>
          </ModernCard>

          {/* Desktop Version Card */}
          <ModernCard   
            icon="desktop-outline"
            title="Desktop Version"
            subtitle="Access the full web experience"
            onPress={() => handleLinkPress("https://hisvoice.vercel.app/")}
            delay={300}
            cardId="desktop"
          >
            <View
              style={{
                flexDirection: "row",
                alignItems: "center",
                backgroundColor: theme.colors.surface,
                padding: 12,
                borderRadius: 12,
                marginTop: 8,
              }}
            >
              <Ionicons
                name="globe-outline"
                size={18}
                color={theme.colors.accent}
              />
              <Text
                style={{
                  fontSize: 14,
                  color: theme.colors.accent,
                  marginLeft: 8,
                  fontFamily: "ZillaSlab",
                  fontWeight: "500",
                }}
              >
                hisvoice.vercel.app
              </Text>
            </View>
          </ModernCard>

          {/* Features Card */}
          <ModernCard   
            icon="list-outline"
            title="Features"
            delay={400}
            cardId="features"
          >
            <View style={{ gap: 12 }}>
              {[
                { icon: "headset-outline" as AboutIconName, text: "Audio Sermons" },
                { icon: "document-text-outline" as AboutIconName, text: "Transcribed Text" },
                { icon: "search-outline" as AboutIconName, text: "Search Content" },
                { icon: "bookmark-outline" as AboutIconName, text: "Save Favorites" },
                { icon: "settings-outline" as AboutIconName, text: "Customize Experience" },
              ].map((feature, index) => (
                <View
                  key={index}
                  style={{
                    flexDirection: "row",
                    alignItems: "center",
                  }}
                >
                  <View
                    style={{
                      width: 24,
                      height: 24,
                      borderRadius: 12,
                      backgroundColor: theme.colors.surface,
                      justifyContent: "center",
                      alignItems: "center",
                      marginRight: 12,
                    }}
                  >
                    <Ionicons
                      name={feature.icon}
                      size={12}
                      color={theme.colors.accent}
                    />
                  </View>
                  <Text
                    style={{
                      fontSize: 14,
                      color: theme.colors.text,
                      fontFamily: "ZillaSlab",
                    }}
                  >
                    {feature.text}
                  </Text>
                </View>
              ))}
            </View>
          </ModernCard>

          {/* Website Preview Card */}
          <ModernCard   
            icon="image-outline"
            title="Website Preview"
            onPress={() => handleLinkPress("https://hisvoice.vercel.app/")}
            delay={500}
            cardId="preview"
          >
            <View
              style={{
                borderRadius: 12,
                overflow: "hidden",
                marginTop: 8,
              }}
            >
              <Image
                source={require("../../../../assets/site.png")}
                style={{
                  width: "100%",
                  height: 150,
                  borderRadius: 12,
                }}
                resizeMode="cover"
              />
              <View
                style={{
                  position: "absolute",
                  bottom: 0,
                  left: 0,
                  right: 0,
                  backgroundColor: "rgba(0,0,0,0.7)",
                  padding: 12,
                  flexDirection: "row",
                  justifyContent: "space-between",
                  alignItems: "center",
                }}
              >
                <Text
                  style={{
                    color: "white",
                    fontSize: 14,
                    fontWeight: "500",
                    fontFamily: "ZillaSlab",
                  }}
                >
                  Visit Website
                </Text>
                <View
                  style={{
                    backgroundColor: "rgba(255,255,255,0.2)",
                    paddingHorizontal: 8,
                    paddingVertical: 4,
                    borderRadius: 12,
                    flexDirection: "row",
                    alignItems: "center",
                  }}
                >
                  <Text
                    style={{
                      color: "white",
                      fontSize: 12,
                      marginRight: 4,
                    }}
                  >
                    Open
                  </Text>
                  <Ionicons name="open-outline" size={12} color="white" />
                </View>
              </View>
            </View>
          </ModernCard>

          {/* Contact Card */}
          <ModernCard   
            icon="mail-outline"
            title="Contact & Support"
            delay={600}
            cardId="contact"
          >
            <View
              style={{
                flexDirection: "row",
                justifyContent: "space-around",
                marginTop: 8,
              }}
            >
              {[
                { icon: "logo-facebook", label: "Facebook" },
                { icon: "logo-twitter", label: "Twitter" },
                { icon: "logo-youtube", label: "YouTube" },
                { icon: "mail-outline", label: "Email" },
              ].map((social, index) => (
                <TouchableOpacity
                  disabled={true}
                  key={index}
                  style={{
                    width: 48,
                    height: 48,
                    borderRadius: 24,
                    backgroundColor: theme.dark
                      ? "rgba(61, 61, 61, 0.73)"
                      : "rgba(193, 191, 191, 0.388)",
                    justifyContent: "center",
                    alignItems: "center",
                    borderWidth: 1,
                    borderColor: theme.dark
                      ? "rgba(255, 255, 255, 0.1)"
                      : "rgba(0, 0, 0, 0.05)",
                  }}
                >
                  <Ionicons
                    name={social.icon as AboutIconName}
                    size={20}
                    color={theme.colors.textFaint}
                  />
                </TouchableOpacity>
              ))}
            </View>
          </ModernCard>

          {/* Footer */}
          <View
            style={{
              alignItems: "center",
              marginTop: 20,
              marginBottom: 40,
            }}
          >
            <Text
              style={{
                fontSize: 12,
                color: theme.colors.text + "60",
                fontFamily: "ZillaSlab",
                textAlign: "center",
              }}
            >
              © 2025 His Voice App. All rights reserved.
            </Text>
            <Text
              style={{
                fontSize: 11,
                color: theme.colors.text + "40",
                fontFamily: "ZillaSlab",
                textAlign: "center",
                marginTop: 4,
              }}
            >
              Made with ♥ for the community
            </Text>
          </View>
        </ScrollView>
      </SafeAreaView>

      <DraggableFloatingButton />
    </View>
  );
}

export default About;


