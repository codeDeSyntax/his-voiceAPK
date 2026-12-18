import React, { useState, useEffect } from "react";
import {
  View,
  Text,
  Pressable,
  StyleSheet,
  ActivityIndicator,
  Animated,
  Easing,
} from "react-native";
import Slider from "@react-native-community/slider";
import * as Audio from "expo-audio";
import { setAudioModeAsync } from "expo-audio";
import { LinearGradient } from "expo-linear-gradient";
import { Ionicons, MaterialCommunityIcons } from "@expo/vector-icons";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useAppContext } from "../../../providers/SermonProvider";
import { responsiveFontSize } from "../../../shared/utils/responsiveUtils";
import { Asset } from "expo-asset";
import type { AudioPlayerProps } from "../types";

const PLAYBACK_RATES = [1, 1.25, 1.5, 1.75, 2, 0.75];
const PLAY_BTN_SIZE = 72;
const SKIP_SECONDS = 15;

const normalizeAudioUrl = (url: string): string => {
  if (!url) return "";
  let cleanUrl = url.trim();
  // Ensure HTTPS to prevent Android cleartext blocking
  cleanUrl = cleanUrl.replace(/^http:\/\//i, "https://");
  try {
    // Decode in case url already has %20 etc., then encode to prevent double-encoding (%2520)
    const decoded = decodeURI(cleanUrl);
    return encodeURI(decoded);
  } catch {
    return encodeURI(cleanUrl);
  }
};

const formatTime = (seconds: number): string => {
  if (!seconds || isNaN(seconds)) return "0:00";
  const totalSeconds = Math.floor(seconds);
  const hours = Math.floor(totalSeconds / 3600);
  const mins = Math.floor((totalSeconds % 3600) / 60);
  const secs = totalSeconds % 60;
  if (hours > 0) {
    return `${hours}:${mins.toString().padStart(2, "0")}:${secs.toString().padStart(2, "0")}`;
  }
  return `${mins}:${secs.toString().padStart(2, "0")}`;
};

const AudioPlayer = ({
  audioUrl,
  sermonTitle,
  sermonDate,
  sermonLocation,
}: AudioPlayerProps) => {
  const { theme } = useAppContext();
  const insets = useSafeAreaInsets();
  const playableAudioUrl = audioUrl ? normalizeAudioUrl(audioUrl) : "";
  const [error, setError] = useState<string | null>(null);
  const [looping, setLooping] = useState(false);
  const [rateIndex, setRateIndex] = useState(0);
  const [isScrubbing, setIsScrubbing] = useState(false);
  const [scrubPosition, setScrubPosition] = useState(0);

  const bgColor = theme.colors.background;
  const inkColor = theme.colors.ink;
  const mutedTextColor = theme.colors.textMuted;
  const faintTextColor = theme.colors.textFaint;
  const accentColor = theme.colors.accent;
  const onAccentColor = theme.colors.onAccent;
  const sliderTrackBg = theme.colors.surfaceStrong;
  const playbackRate = PLAYBACK_RATES[rateIndex];

  useEffect(() => {
    setAudioModeAsync({
      playsInSilentMode: true,
      shouldPlayInBackground: true,
      interruptionMode: "doNotMix",
    }).catch(() => {});
  }, []);

  const player = Audio.useAudioPlayer(playableAudioUrl, {
    updateInterval: 250,
    downloadFirst: false,
  });
  const status = Audio.useAudioPlayerStatus(player);
  const displayedError = status.error ? "Failed to load audio stream" : error;

  // Ambient pulse and vinyl rotation animations
  const pulseAnim = useState(() => new Animated.Value(1))[0];
  const rotateAnim = useState(() => new Animated.Value(0))[0];

  useEffect(() => {
    if (status.playing) {
      const pulse = Animated.loop(
        Animated.sequence([
          Animated.timing(pulseAnim, {
            toValue: 1.03,
            duration: 1800,
            easing: Easing.inOut(Easing.sin),
            useNativeDriver: true,
          }),
          Animated.timing(pulseAnim, {
            toValue: 1,
            duration: 1800,
            easing: Easing.inOut(Easing.sin),
            useNativeDriver: true,
          }),
        ]),
      );
      const rotate = Animated.loop(
        Animated.timing(rotateAnim, {
          toValue: 1,
          duration: 16000,
          easing: Easing.linear,
          useNativeDriver: true,
        }),
      );
      pulse.start();
      rotate.start();
      return () => {
        pulse.stop();
        rotate.stop();
      };
    } else {
      pulseAnim.setValue(1);
    }
  }, [status.playing, pulseAnim, rotateAnim]);

  // Lock screen controls
  useEffect(() => {
    if (!player || !status.isLoaded || !sermonTitle) return;
    const activate = async () => {
      try {
        const asset = Asset.fromModule(require("../../../../assets/roundedLam.png"));
        await asset.downloadAsync();
        const artworkUri = asset.localUri ?? asset.uri;
        let displayTitle = sermonTitle;
        if (sermonTitle.length > 10) {
          const trimmed = sermonTitle.slice(0, 10);
          const lastSpace = trimmed.lastIndexOf(" ");
          displayTitle =
            (lastSpace > 3 ? trimmed.slice(0, lastSpace) : trimmed) + "...";
        }
        player.setActiveForLockScreen?.(
          true,
          {
            title: displayTitle,
            artist: "Robert Lambert Lee",
            albumTitle: "His Voice",
            artworkUrl: artworkUri,
          },
          { showSeekBackward: true, showSeekForward: true },
        );
      } catch (e) {
        if (__DEV__)
          console.warn("[AudioPlayer] setActiveForLockScreen failed:", e);
      }
    };
    activate();
  }, [player, status.isLoaded, sermonTitle]);

  if (!playableAudioUrl) return <Text>No message available</Text>;
  if (!theme?.colors) return <Text>Theme not available</Text>;
  if (!player) {
    return (
      <View style={[styles.loadingFallback, { backgroundColor: bgColor }]}>
        <ActivityIndicator size="large" color={accentColor} />
      </View>
    );
  }

  const togglePlayPause = () => {
    try {
      if (displayedError) {
        setError(null);
        player.play();
        return;
      }
      if (status.playing) player.pause();
      else player.play();
    } catch (err) {
      console.error("Error toggling play/pause:", err);
      setError("Failed to play audio stream");
    }
  };

  const handleScrubStart = () => {
    setIsScrubbing(true);
    setScrubPosition(status.currentTime);
  };

  const handleScrubChange = (value: number) => {
    setScrubPosition(value);
  };

  const handleScrubComplete = (value: number) => {
    setIsScrubbing(false);
    try {
      player.seekTo(value);
    } catch (err) {
      console.error("Error seeking:", err);
    }
  };

  const handleSkipBackward = () => {
    try {
      player.seekTo(Math.max(0, status.currentTime - SKIP_SECONDS));
    } catch (err) {
      console.error("Error skipping:", err);
    }
  };

  const handleSkipForward = () => {
    try {
      player.seekTo(Math.min(status.duration, status.currentTime + SKIP_SECONDS));
    } catch (err) {
      console.error("Error skipping:", err);
    }
  };

  const toggleLoop = () => {
    const next = !looping;
    setLooping(next);
    try {
      // Expo Audio exposes looping as a mutable native-player property.
      // eslint-disable-next-line react-hooks/immutability
      player.loop = next;
    } catch {}
  };

  const cyclePlaybackRate = () => {
    const nextIndex = (rateIndex + 1) % PLAYBACK_RATES.length;
    setRateIndex(nextIndex);
    try {
      player.setPlaybackRate(PLAYBACK_RATES[nextIndex]);
    } catch {}
  };

  const displayTime = isScrubbing ? scrubPosition : status.currentTime;
  const duration = status.duration || 0;
  const progressPercent = duration > 0 ? Math.min(100, (displayTime / duration) * 100) : 0;

  return (
    <View
      style={[
        styles.container,
        {
          backgroundColor: bgColor,
          paddingBottom: Math.max(insets.bottom + 24, 32),
        },
      ]}
    >
      {/* Hero Acoustic Art Pattern */}
      <View style={styles.artworkStage}>
        <LinearGradient
          colors={[
            theme.colors.surface,
            "transparent",
          ]}
          start={{ x: 0.5, y: 0.15 }}
          end={{ x: 0.5, y: 0.9 }}
          style={styles.stageGlow}
        />

        <Animated.View
          style={[
            styles.ambientRing,
            {
              borderColor: theme.colors.divider,
              backgroundColor: theme.colors.surface,
              transform: [{ scale: pulseAnim }],
            },
          ]}
        >
          <Animated.View
            style={[
              styles.orbitalRing,
              {
                borderColor: theme.colors.border,
                transform: [
                  {
                    rotate: rotateAnim.interpolate({
                      inputRange: [0, 1],
                      outputRange: ["0deg", "360deg"],
                    }),
                  },
                ],
              },
            ]}
          >
            <View
              style={[
                styles.orbitalNode,
                { backgroundColor: accentColor },
              ]}
            />
          </Animated.View>

          <View
            style={[
              styles.discFrame,
              {
                backgroundColor: theme.colors.surfaceElevated,
                borderColor: theme.colors.border,
                shadowColor: theme.colors.shadow,
              },
            ]}
          >
            <View
              style={[
                styles.innerGroove,
                { borderColor: theme.colors.divider },
              ]}
            />
            <View style={styles.waveBars}>
              {[18, 34, 50, 38, 22].map((barH, idx) => (
                <View
                  key={idx}
                  style={[
                    styles.waveBar,
                    {
                      height: barH,
                      backgroundColor:
                        idx === 2 ? accentColor : theme.colors.textMuted,
                      opacity: status.playing ? 0.9 : 0.45,
                    },
                  ]}
                />
              ))}
            </View>
          </View>
        </Animated.View>
      </View>

      {/* Title, metadata & status */}
      <View style={styles.infoBlock}>
        <Text
          style={[styles.sermonTitle, { color: inkColor }]}
          numberOfLines={3}
        >
          {sermonTitle}
        </Text>

        {(sermonDate || sermonLocation) && (
          <View style={styles.metaRow}>
            {sermonDate ? (
              <View
                style={[
                  styles.metaPill,
                  {
                    backgroundColor: theme.colors.surface,
                    borderColor: theme.colors.border,
                  },
                ]}
              >
                <Text style={[styles.metaPillText, { color: mutedTextColor }]}>
                  {sermonDate}
                </Text>
              </View>
            ) : null}
            {sermonLocation ? (
              <Text
                style={[styles.locationText, { color: faintTextColor }]}
                numberOfLines={1}
              >
                {sermonLocation}
              </Text>
            ) : null}
          </View>
        )}

        {!status.isLoaded && !displayedError ? (
          <Text style={[styles.statusHint, { color: mutedTextColor }]}>
            Loading audio stream…
          </Text>
        ) : status.isLoaded && status.isBuffering ? (
          <Text style={[styles.statusHint, { color: mutedTextColor }]}>
            Buffering…
          </Text>
        ) : displayedError ? (
          <Text style={[styles.statusHint, { color: theme.colors.error }]}>
            {displayedError}
          </Text>
        ) : null}
      </View>

      {/* Scrubber & time */}
      <View style={styles.sliderSection}>
        <View style={styles.sliderTrackWrap}>
          <View
            style={[styles.sliderTrackBg, { backgroundColor: sliderTrackBg }]}
          />
          <View
            style={[
              styles.sliderTrackFill,
              {
                backgroundColor: accentColor,
                width: `${progressPercent}%`,
              },
            ]}
          />
          <Slider
            style={styles.sliderOverlay}
            minimumValue={0}
            maximumValue={duration || 1}
            value={Math.max(0, Math.min(displayTime, duration || 1))}
            onSlidingStart={handleScrubStart}
            onValueChange={handleScrubChange}
            onSlidingComplete={handleScrubComplete}
            minimumTrackTintColor="transparent"
            maximumTrackTintColor="transparent"
            thumbTintColor={accentColor}
            disabled={!status.isLoaded}
            step={1}
          />
        </View>
        <View style={styles.timeRow}>
          <Text style={[styles.timeText, { color: mutedTextColor }]}>
            {formatTime(displayTime)}
          </Text>
          <Text style={[styles.timeText, { color: faintTextColor }]}>
            {duration > 0 ? formatTime(duration) : "--:--"}
          </Text>
        </View>
      </View>

      {/* Transport controls */}
      <View style={styles.transportRow}>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={looping ? "Disable repeat" : "Enable repeat"}
          onPress={toggleLoop}
          style={({ pressed }) => [
            styles.utilityBtn,
            {
              backgroundColor: looping
                ? theme.colors.surfaceStrong
                : pressed
                  ? theme.colors.surface
                  : "transparent",
            },
          ]}
        >
          <Ionicons
            name="repeat"
            size={20}
            color={looping ? inkColor : faintTextColor}
          />
        </Pressable>

        <Pressable
          accessibilityRole="button"
          accessibilityLabel={`Rewind ${SKIP_SECONDS} seconds`}
          onPress={handleSkipBackward}
          disabled={!status.isLoaded}
          style={({ pressed }) => [
            styles.skipBtn,
            { opacity: !status.isLoaded ? 0.35 : pressed ? 0.55 : 1 },
          ]}
        >
          <MaterialCommunityIcons
            name="rewind-15"
            size={28}
            color={inkColor}
          />
        </Pressable>

        <Pressable
          accessibilityRole="button"
          accessibilityLabel={
            displayedError
              ? "Retry audio"
              : status.playing
                ? "Pause"
                : "Play"
          }
          onPress={togglePlayPause}
          disabled={!status.isLoaded && !displayedError}
          style={({ pressed }) => [
            styles.playBtn,
            {
              backgroundColor: accentColor,
              shadowColor: theme.colors.shadow,
              transform: [{ scale: pressed ? 0.94 : 1 }],
              opacity: !status.isLoaded && !displayedError ? 0.7 : 1,
            },
          ]}
        >
          {displayedError ? (
            <Ionicons name="refresh" size={28} color={onAccentColor} />
          ) : !status.isLoaded || (status.isBuffering && !status.playing) ? (
            <ActivityIndicator size="small" color={onAccentColor} />
          ) : (
            <Ionicons
              name={status.playing ? "pause" : "play"}
              size={30}
              color={onAccentColor}
              style={!status.playing && { marginLeft: 3 }}
            />
          )}
        </Pressable>

        <Pressable
          accessibilityRole="button"
          accessibilityLabel={`Fast forward ${SKIP_SECONDS} seconds`}
          onPress={handleSkipForward}
          disabled={!status.isLoaded}
          style={({ pressed }) => [
            styles.skipBtn,
            { opacity: !status.isLoaded ? 0.35 : pressed ? 0.55 : 1 },
          ]}
        >
          <MaterialCommunityIcons
            name="fast-forward-15"
            size={28}
            color={inkColor}
          />
        </Pressable>

        <Pressable
          accessibilityRole="button"
          accessibilityLabel={`Playback speed ${playbackRate}x`}
          onPress={cyclePlaybackRate}
          style={({ pressed }) => [
            styles.speedPill,
            {
              backgroundColor:
                playbackRate !== 1
                  ? theme.colors.surfaceStrong
                  : pressed
                    ? theme.colors.surface
                    : "transparent",
              borderColor:
                playbackRate !== 1 ? theme.colors.border : "transparent",
            },
          ]}
        >
          <Text
            style={[
              styles.speedText,
              { color: playbackRate !== 1 ? inkColor : mutedTextColor },
            ]}
          >
            {playbackRate}x
          </Text>
        </Pressable>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  loadingFallback: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
  },
  container: {
    flex: 1,
    paddingHorizontal: 26,
    justifyContent: "space-between",
  },
  artworkStage: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    minHeight: 220,
  },
  stageGlow: {
    position: "absolute",
    width: 280,
    height: 280,
    borderRadius: 140,
  },
  ambientRing: {
    width: 224,
    height: 224,
    borderRadius: 112,
    borderWidth: StyleSheet.hairlineWidth,
    alignItems: "center",
    justifyContent: "center",
  },
  orbitalRing: {
    position: "absolute",
    width: 196,
    height: 196,
    borderRadius: 98,
    borderWidth: 1,
    borderStyle: "dashed",
    alignItems: "center",
  },
  orbitalNode: {
    width: 7,
    height: 7,
    borderRadius: 3.5,
    marginTop: -4,
  },
  discFrame: {
    width: 152,
    height: 152,
    borderRadius: 76,
    borderWidth: 1,
    alignItems: "center",
    justifyContent: "center",
    shadowOffset: { width: 0, height: 14 },
    shadowOpacity: 0.2,
    shadowRadius: 24,
    elevation: 10,
  },
  innerGroove: {
    position: "absolute",
    width: 124,
    height: 124,
    borderRadius: 62,
    borderWidth: StyleSheet.hairlineWidth,
  },
  waveBars: {
    flexDirection: "row",
    alignItems: "center",
    gap: 7,
  },
  waveBar: {
    width: 4,
    borderRadius: 2,
  },
  infoBlock: {
    alignItems: "center",
    marginBottom: 20,
    paddingHorizontal: 8,
  },
  sermonTitle: {
    fontSize: responsiveFontSize(23),
    fontFamily: "Philosopher",
    textAlign: "center",
    lineHeight: responsiveFontSize(29),
    letterSpacing: -0.3,
  },
  metaRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    flexWrap: "wrap",
    gap: 8,
    marginTop: 10,
  },
  metaPill: {
    paddingHorizontal: 10,
    paddingVertical: 3,
    borderRadius: 999,
    borderWidth: StyleSheet.hairlineWidth,
  },
  metaPillText: {
    fontFamily: "ZillaSlab-SemiBold",
    fontSize: 11,
    letterSpacing: 0.3,
  },
  locationText: {
    fontFamily: "ZillaSlab",
    fontSize: 12,
  },
  statusHint: {
    fontSize: 12,
    fontFamily: "ZillaSlab",
    marginTop: 10,
    textAlign: "center",
  },
  sliderSection: {
    width: "100%",
    marginBottom: 22,
  },
  sliderTrackWrap: {
    height: 34,
    justifyContent: "center",
  },
  sliderTrackBg: {
    position: "absolute",
    left: 0,
    right: 0,
    height: 4,
    borderRadius: 2,
  },
  sliderTrackFill: {
    position: "absolute",
    left: 0,
    height: 4,
    borderRadius: 2,
  },
  sliderOverlay: {
    position: "absolute",
    left: -8,
    right: -8,
    height: 34,
  },
  timeRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginTop: -2,
  },
  timeText: {
    fontSize: 12,
    fontFamily: "ZillaSlab-SemiBold",
    fontVariant: ["tabular-nums"],
    letterSpacing: 0.3,
  },
  transportRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 4,
  },
  utilityBtn: {
    width: 44,
    height: 44,
    borderRadius: 22,
    alignItems: "center",
    justifyContent: "center",
  },
  skipBtn: {
    width: 48,
    height: 48,
    alignItems: "center",
    justifyContent: "center",
  },
  playBtn: {
    width: PLAY_BTN_SIZE,
    height: PLAY_BTN_SIZE,
    borderRadius: PLAY_BTN_SIZE / 2,
    alignItems: "center",
    justifyContent: "center",
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.24,
    shadowRadius: 16,
    elevation: 8,
  },
  speedPill: {
    minWidth: 44,
    height: 34,
    paddingHorizontal: 8,
    borderRadius: 999,
    borderWidth: StyleSheet.hairlineWidth,
    alignItems: "center",
    justifyContent: "center",
  },
  speedText: {
    fontFamily: "ZillaSlab-SemiBold",
    fontSize: 12.5,
    fontVariant: ["tabular-nums"],
  },
});

export default AudioPlayer;
