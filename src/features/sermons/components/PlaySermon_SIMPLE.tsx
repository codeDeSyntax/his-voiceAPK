import React, { useState, useCallback } from "react";
import {
  View,
  Text,
  StyleSheet,
  Pressable,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useAppContext } from "../../../providers/SermonProvider";
import { useRouter } from "expo-router";
import AudioPlayer from "./AudioPlayer";
import AudioPlaylist from "./AudioPlaylist";
import { Ionicons } from "@expo/vector-icons";
import { responsiveFontSize } from "../../../shared/utils/responsiveUtils";
import type { Sermon } from "../types";

const PlaySermon = () => {
  const { selectedSermon, setSelectedSermon, theme } = useAppContext();
  const navigation = useRouter();
  const insets = useSafeAreaInsets();
  const [showPlaylist, setShowPlaylist] = useState(false);

  const handleOpenPlaylist = useCallback(() => {
    setShowPlaylist(true);
  }, []);

  const handleClosePlaylist = useCallback(() => {
    setShowPlaylist(false);
  }, []);

  const handleSermonSelect = useCallback(
    (sermon: Sermon) => {
      setSelectedSermon(sermon);
    },
    [setSelectedSermon],
  );

  if (!selectedSermon) {
    return (
      <View
        style={[
          styles.emptyWrap,
          { backgroundColor: theme.colors.background },
        ]}
      >
        <Text style={[styles.emptyText, { color: theme.colors.textMuted }]}>
          No sermon selected
        </Text>
      </View>
    );
  }

  if (selectedSermon.type !== "mp3") {
    return (
      <View
        style={[
          styles.emptyWrap,
          { backgroundColor: theme.colors.background },
        ]}
      >
        <Text style={[styles.emptyText, { color: theme.colors.textMuted }]}>
          This is not an audio sermon
        </Text>
      </View>
    );
  }

  const downloadLink =
    selectedSermon.downloadLink || selectedSermon.audioUrl || "";

  const handleBack = () => {
    if (navigation.canGoBack()) {
      navigation.back();
    } else {
      navigation.replace("/");
    }
  };

  return (
    <View style={[styles.root, { backgroundColor: theme.colors.background }]}>
      {/* Top bar */}
      <View style={[styles.topBar, { paddingTop: insets.top + 8 }]}>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Go back"
          onPress={handleBack}
          style={({ pressed }) => [
            styles.iconBtn,
            {
              backgroundColor: pressed
                ? theme.colors.surfaceStrong
                : theme.colors.surface,
              borderColor: theme.colors.border,
            },
          ]}
        >
          <Ionicons name="chevron-back" size={20} color={theme.colors.ink} />
        </Pressable>

        <View style={styles.topCenter}>
          <Text style={[styles.topEyebrow, { color: theme.colors.textFaint }]}>
            AUDIO SERMON
          </Text>
          <Text
            style={[styles.topSubtitle, { color: theme.colors.textMuted }]}
            numberOfLines={1}
          >
            Robert Lambert Lee
          </Text>
        </View>

        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Open audio sermons playlist"
          onPress={handleOpenPlaylist}
          style={({ pressed }) => [
            styles.iconBtn,
            {
              backgroundColor: pressed
                ? theme.colors.surfaceStrong
                : theme.colors.surface,
              borderColor: theme.colors.border,
            },
          ]}
        >
          <Ionicons name="list" size={20} color={theme.colors.ink} />
        </Pressable>
      </View>

      {/* Player */}
      {downloadLink ? (
        <AudioPlayer
          key={downloadLink}
          audioUrl={downloadLink}
          sermonTitle={selectedSermon.title}
          sermonDate={selectedSermon.date}
          sermonLocation={selectedSermon.location}
        />
      ) : (
        <View style={styles.emptyWrap}>
          <Ionicons
            name="musical-note-outline"
            size={48}
            color={theme.colors.textFaint}
            style={{ marginBottom: 14 }}
          />
          <Text style={[styles.emptyText, { color: theme.colors.textMuted }]}>
            No audio available for this sermon
          </Text>
        </View>
      )}

      {/* Audio Playlist Modal */}
      <AudioPlaylist
        visible={showPlaylist}
        onClose={handleClosePlaylist}
        currentSermon={selectedSermon}
        onSermonSelect={handleSermonSelect}
      />
    </View>
  );
};

const styles = StyleSheet.create({
  root: {
    flex: 1,
  },
  topBar: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 20,
    paddingBottom: 8,
  },
  iconBtn: {
    width: 42,
    height: 42,
    borderRadius: 21,
    borderWidth: StyleSheet.hairlineWidth,
    justifyContent: "center",
    alignItems: "center",
  },
  topCenter: {
    flex: 1,
    alignItems: "center",
    paddingHorizontal: 12,
  },
  topEyebrow: {
    fontSize: 10,
    fontFamily: "ZillaSlab-SemiBold",
    letterSpacing: 2.2,
  },
  topSubtitle: {
    fontSize: 12,
    fontFamily: "ZillaSlab",
    marginTop: 2,
  },
  emptyWrap: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    paddingHorizontal: 40,
  },
  emptyText: {
    fontSize: responsiveFontSize(14),
    fontFamily: "Philosopher",
    textAlign: "center",
    lineHeight: 22,
  },
});

export default PlaySermon;
