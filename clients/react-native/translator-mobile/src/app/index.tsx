
import React, { useState } from "react";
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  ScrollView,
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
  Alert,
  Clipboard,
} from "react-native";
import * as Speech from "expo-speech";

const API_URL = process.env.EXPO_PUBLIC_TR_URL;
const API_USER = process.env.EXPO_PUBLIC_TR_USER;
const API_PASS = process.env.EXPO_PUBLIC_TR_PASS;

const SOURCE_LANGUAGE = "English";
const TARGET_LANGUAGE = "Moroccan Darija";

function getAuthorizationHeader() {
  if (!API_USER || !API_PASS) {
    throw new Error("API username or password is missing in your .env file.");
  }

  return "Basic " + btoa(`${API_USER}:${API_PASS}`);
}

export default function HomeScreen() {
  const [inputText, setInputText] = useState("");
  const [translatedText, setTranslatedText] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const translate = async () => {
    if (!inputText.trim()) {
      Alert.alert("Empty text", "Please enter some text to translate.");
      return;
    }

    if (!API_URL) {
      setError("API URL is missing. Check your .env file.");
      return;
    }

    try {
      setLoading(true);
      setError("");
      setTranslatedText("");

      console.log("API URL:", API_URL);
      console.log("API username:", API_USER);

      const response = await fetch(API_URL, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Accept: "application/json",
          Authorization: getAuthorizationHeader(),
        },
        body: JSON.stringify({
          text: inputText.trim(),
          sourceLanguage: SOURCE_LANGUAGE,
          targetLanguage: TARGET_LANGUAGE,
        }),
      });

      const responseText = await response.text();

      console.log("HTTP status:", response.status);
      console.log("API response:", responseText);

      if (!response.ok) {
        throw new Error(`HTTP ${response.status}: ${responseText}`);
      }

      const data = JSON.parse(responseText);

      if (!data.translatedText) {
        throw new Error("The API response does not contain translatedText.");
      }

      setTranslatedText(data.translatedText);
    } catch (err) {
      console.error("Translation error:", err);
      setError(
        err instanceof Error ? err.message : "An unexpected error occurred."
      );
    } finally {
      setLoading(false);
    }
  };

  const copyTranslation = async () => {
    if (!translatedText) return;

    Clipboard.setString(translatedText);
    Alert.alert("Copied!", "Translation copied to clipboard.");
  };

  const speakTranslation = () => {
    if (!translatedText) return;

    Speech.stop();
    Speech.speak(translatedText, {
      language: "ar",
      rate: 0.85,
      pitch: 1.0,
    });
  };

  const clearAll = () => {
    setInputText("");
    setTranslatedText("");
    setError("");
    Speech.stop();
  };

  return (
    <KeyboardAvoidingView
      style={styles.screen}
      behavior={Platform.OS === "ios" ? "padding" : undefined}
    >
      <ScrollView
        contentContainerStyle={styles.container}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
      >
        {/* HEADER */}
        <View style={styles.header}>
          <View style={styles.logo}>
            <Text style={styles.logoText}>T</Text>
          </View>

          <View style={styles.headerText}>
            <Text style={styles.appName}>LingoFlow</Text>
            <Text style={styles.appSubtitle}>Your world, translated.</Text>
          </View>

          <View style={styles.statusBadge}>
            <View style={styles.statusDot} />
            <Text style={styles.statusText}>ONLINE</Text>
          </View>
        </View>

        {/* INTRO */}
        <View style={styles.intro}>
          <Text style={styles.eyebrow}>BREAK THE LANGUAGE BARRIER</Text>
          <Text style={styles.title}>
            Words connect{"\n"}
            <Text style={styles.titleAccent}>worlds.</Text>
          </Text>
          <Text style={styles.description}>
            Translate naturally and communicate without limits.
          </Text>
        </View>

        {/* LANGUAGE SELECTORS */}
        <View style={styles.languageCard}>
          <View style={styles.languageBlock}>
            <Text style={styles.languageLabel}>FROM</Text>
            <Text style={styles.languageName}>🇬🇧 English</Text>
          </View>

          <View style={styles.swapCircle}>
            <Text style={styles.swapText}>→</Text>
          </View>

          <View style={[styles.languageBlock, styles.targetLanguage]}>
            <Text style={styles.languageLabel}>TO</Text>
            <Text style={styles.languageName}>🇲🇦 Darija</Text>
          </View>
        </View>

        {/* INPUT CARD */}
        <View style={styles.inputCard}>
          <View style={styles.cardHeader}>
            <Text style={styles.cardTitle}>Your text</Text>
            <Text style={styles.characterCount}>
              {inputText.length} characters
            </Text>
          </View>

          <TextInput
            style={styles.textInput}
            placeholder="Write something you want to translate..."
            placeholderTextColor="#777E95"
            value={inputText}
            onChangeText={(value) => {
              setInputText(value);
              setError("");
            }}
            multiline
            textAlignVertical="top"
            maxLength={2000}
          />

          <View style={styles.inputFooter}>
            <Text style={styles.inputHint}>✦ Express yourself freely</Text>

            <TouchableOpacity onPress={clearAll} style={styles.clearButton}>
              <Text style={styles.clearText}>Clear</Text>
            </TouchableOpacity>
          </View>
        </View>

        {/* TRANSLATE BUTTON */}
        <TouchableOpacity
          style={[styles.translateButton, loading && styles.disabledButton]}
          onPress={translate}
          disabled={loading}
          activeOpacity={0.85}
        >
          {loading ? (
            <ActivityIndicator color="#FFFFFF" />
          ) : (
            <>
              <Text style={styles.translateButtonText}>Translate now</Text>
              <Text style={styles.translateArrow}>→</Text>
            </>
          )}
        </TouchableOpacity>

        {/* ERROR MESSAGE */}
        {error ? (
          <View style={styles.errorCard}>
            <Text style={styles.errorTitle}>Translation failed</Text>
            <Text style={styles.errorText}>{error}</Text>
          </View>
        ) : null}

        {/* RESULT CARD */}
        {translatedText ? (
          <View style={styles.resultCard}>
            <View style={styles.resultHeader}>
              <View>
                <Text style={styles.resultLabel}>YOUR TRANSLATION</Text>
                <Text style={styles.resultLanguage}>🇲🇦 Moroccan Darija</Text>
              </View>

              <View style={styles.successBadge}>
                <Text style={styles.successText}>✓ DONE</Text>
              </View>
            </View>

            <Text style={styles.resultText} selectable>
              {translatedText}
            </Text>

            <View style={styles.resultDivider} />

            <View style={styles.resultActions}>
              <TouchableOpacity
                style={styles.actionButton}
                onPress={copyTranslation}
                activeOpacity={0.7}
              >
                <Text style={styles.actionIcon}>▣</Text>
                <Text style={styles.actionText}>Copy</Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={styles.actionButton}
                onPress={speakTranslation}
                activeOpacity={0.7}
              >
                <Text style={styles.actionIcon}>♫</Text>
                <Text style={styles.actionText}>Listen</Text>
              </TouchableOpacity>
            </View>
          </View>
        ) : null}

        {/* FOOTER */}
        <View style={styles.footer}>
          <View style={styles.footerLine} />
          <Text style={styles.footerText}>
            MADE WITH CARE · POWERED BY AI
          </Text>
          <Text style={styles.footerSubtext}>
            Connecting languages, one word at a time.
          </Text>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: "#0B1020",
  },

  container: {
    paddingHorizontal: 22,
    paddingTop: Platform.OS === "ios" ? 65 : 45,
    paddingBottom: 45,
  },

  header: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 42,
  },

  logo: {
    width: 45,
    height: 45,
    borderRadius: 15,
    backgroundColor: "#7657F6",
    alignItems: "center",
    justifyContent: "center",
    shadowColor: "#7657F6",
    shadowOpacity: 0.35,
    shadowRadius: 12,
    elevation: 6,
  },

  logoText: {
    color: "#FFFFFF",
    fontSize: 25,
    fontWeight: "900",
  },

  headerText: {
    marginLeft: 12,
    flex: 1,
  },

  appName: {
    color: "#FFFFFF",
    fontSize: 19,
    fontWeight: "800",
    letterSpacing: 0.3,
  },

  appSubtitle: {
    color: "#858DA7",
    fontSize: 11,
    marginTop: 3,
  },

  statusBadge: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#172A2A",
    paddingHorizontal: 10,
    paddingVertical: 7,
    borderRadius: 20,
  },

  statusDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: "#36D6A0",
    marginRight: 6,
  },

  statusText: {
    color: "#36D6A0",
    fontSize: 9,
    fontWeight: "800",
    letterSpacing: 0.8,
  },

  intro: {
    marginBottom: 28,
  },

  eyebrow: {
    color: "#A18BFF",
    fontSize: 10,
    fontWeight: "800",
    letterSpacing: 2,
    marginBottom: 13,
  },

  title: {
    color: "#FFFFFF",
    fontSize: 39,
    lineHeight: 46,
    fontWeight: "900",
    letterSpacing: -1.3,
  },

  titleAccent: {
    color: "#9A82FF",
  },

  description: {
    color: "#929AB2",
    fontSize: 14,
    lineHeight: 22,
    marginTop: 12,
    maxWidth: 280,
  },

  languageCard: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#171E33",
    borderRadius: 18,
    padding: 17,
    marginBottom: 18,
    borderWidth: 1,
    borderColor: "#252D45",
  },

  languageBlock: {
    flex: 1,
  },

  targetLanguage: {
    alignItems: "flex-end",
  },

  languageLabel: {
    color: "#747E9B",
    fontSize: 9,
    fontWeight: "800",
    letterSpacing: 1.5,
    marginBottom: 8,
  },

  languageName: {
    color: "#FFFFFF",
    fontSize: 14,
    fontWeight: "700",
  },

  swapCircle: {
    width: 34,
    height: 34,
    borderRadius: 12,
    backgroundColor: "#30265B",
    alignItems: "center",
    justifyContent: "center",
    marginHorizontal: 12,
  },

  swapText: {
    color: "#B5A5FF",
    fontSize: 20,
    fontWeight: "700",
  },

  inputCard: {
    backgroundColor: "#171E33",
    borderRadius: 20,
    padding: 19,
    borderWidth: 1,
    borderColor: "#252D45",
    minHeight: 215,
  },

  cardHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 15,
  },

  cardTitle: {
    color: "#FFFFFF",
    fontSize: 15,
    fontWeight: "800",
  },

  characterCount: {
    color: "#747E9B",
    fontSize: 10,
  },

  textInput: {
    color: "#FFFFFF",
    fontSize: 16,
    lineHeight: 25,
    minHeight: 115,
    padding: 0,
  },

  inputFooter: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginTop: 13,
    paddingTop: 13,
    borderTopWidth: 1,
    borderTopColor: "#293149",
  },

  inputHint: {
    color: "#858DA7",
    fontSize: 10,
  },

  clearButton: {
    paddingVertical: 5,
    paddingHorizontal: 9,
  },

  clearText: {
    color: "#A18BFF",
    fontSize: 11,
    fontWeight: "700",
  },

  translateButton: {
    backgroundColor: "#7657F6",
    borderRadius: 16,
    height: 58,
    marginTop: 20,
    flexDirection: "row",
    justifyContent: "center",
    alignItems: "center",
    shadowColor: "#7657F6",
    shadowOpacity: 0.3,
    shadowRadius: 14,
    shadowOffset: { width: 0, height: 6 },
    elevation: 7,
  },

  disabledButton: {
    opacity: 0.65,
  },

  translateButtonText: {
    color: "#FFFFFF",
    fontSize: 15,
    fontWeight: "800",
    letterSpacing: 0.3,
  },

  translateArrow: {
    color: "#FFFFFF",
    fontSize: 21,
    marginLeft: 12,
    fontWeight: "600",
  },

  errorCard: {
    backgroundColor: "#351D2A",
    borderColor: "#743449",
    borderWidth: 1,
    borderRadius: 15,
    padding: 16,
    marginTop: 18,
  },

  errorTitle: {
    color: "#FF8A9D",
    fontWeight: "800",
    fontSize: 13,
    marginBottom: 6,
  },

  errorText: {
    color: "#F2B8C2",
    fontSize: 12,
    lineHeight: 19,
  },

  resultCard: {
    backgroundColor: "#171E33",
    borderRadius: 20,
    padding: 20,
    marginTop: 25,
    borderWidth: 1,
    borderColor: "#57449C",
  },

  resultHeader: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },

  resultLabel: {
    color: "#A18BFF",
    fontSize: 9,
    fontWeight: "900",
    letterSpacing: 1.5,
    marginBottom: 7,
  },

  resultLanguage: {
    color: "#FFFFFF",
    fontSize: 13,
    fontWeight: "700",
  },

  successBadge: {
    backgroundColor: "#18372F",
    borderRadius: 20,
    paddingHorizontal: 10,
    paddingVertical: 6,
  },

  successText: {
    color: "#48D9A7",
    fontSize: 9,
    fontWeight: "900",
  },

  resultText: {
    color: "#FFFFFF",
    fontSize: 22,
    lineHeight: 38,
    textAlign: "right",
    marginTop: 25,
    writingDirection: "rtl",
  },

  resultDivider: {
    height: 1,
    backgroundColor: "#303750",
    marginTop: 22,
    marginBottom: 15,
  },

  resultActions: {
    flexDirection: "row",
    alignItems: "center",
  },

  actionButton: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#252D45",
    borderRadius: 11,
    paddingHorizontal: 15,
    paddingVertical: 10,
    marginRight: 10,
  },

  actionIcon: {
    color: "#B5A5FF",
    fontSize: 16,
    marginRight: 7,
  },

  actionText: {
    color: "#FFFFFF",
    fontSize: 11,
    fontWeight: "700",
  },

  footer: {
    alignItems: "center",
    marginTop: 45,
  },

  footerLine: {
    width: 35,
    height: 3,
    borderRadius: 2,
    backgroundColor: "#7657F6",
    marginBottom: 17,
  },

  footerText: {
    color: "#737D99",
    fontSize: 9,
    fontWeight: "800",
    letterSpacing: 1.5,
  },

  footerSubtext: {
    color: "#505A75",
    fontSize: 10,
    marginTop: 8,
  },
});
