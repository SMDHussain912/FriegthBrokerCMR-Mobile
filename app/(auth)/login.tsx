import { useState } from "react";
import { Link, useRouter } from "expo-router";
import { KeyboardAvoidingView, Platform, Pressable, ScrollView, Text, TextInput, View } from "react-native";
import { useAuth } from "@/components/AuthContext";
import { styles } from "@/components/ui";

export default function LoginScreen() {
  const router = useRouter();
  const { login, verifyMfaLogin, mfaChallenge } = useAuth();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [mfaCode, setMfaCode] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [pending, setPending] = useState(false);

  async function handleSubmit() {
    if (pending) return;
    setError(null);

    if (mfaChallenge) {
      if (!mfaCode.trim()) {
        setError("Enter your 6-digit authentication code.");
        return;
      }
      setPending(true);
      try {
        await verifyMfaLogin(mfaCode.trim());
        router.replace("/(app)");
      } catch (err: any) {
        setError(err?.message || "MFA verification failed.");
      } finally {
        setPending(false);
      }
      return;
    }

    if (!email.trim() || !password) {
      setError("Email and password are required.");
      return;
    }

    setPending(true);
    try {
      const outcome = await login(email.trim(), password);
      if (!outcome?.requiresMfa) {
        router.replace("/(app)");
      }
    } catch (err: any) {
      setError(err?.message || "Sign in failed.");
    } finally {
      setPending(false);
    }
  }

  return (
    <KeyboardAvoidingView
      style={styles.screen}
      behavior={Platform.OS === "ios" ? "padding" : undefined}
    >
      <ScrollView
        contentContainerStyle={{ flexGrow: 1, justifyContent: "center", padding: 24 }}
        keyboardShouldPersistTaps="handled"
      >
        <Text style={styles.title}>FreightBrokerCMR</Text>
        <Text style={[styles.subtitle, { marginBottom: 24 }]}>
          {mfaChallenge
            ? `Enter MFA verification code for ${mfaChallenge.email}`
            : "Sign in to manage loads and carriers."}
        </Text>

        {error ? (
          <View style={styles.errorBox}>
            <Text style={styles.errorText}>{error}</Text>
          </View>
        ) : null}

        {mfaChallenge ? (
          <>
            <Text style={styles.label}>Authenticator or Backup Code</Text>
            <TextInput
              style={styles.input}
              value={mfaCode}
              onChangeText={setMfaCode}
              placeholder="123456"
              placeholderTextColor="#5b6b87"
              keyboardType="number-pad"
            />
          </>
        ) : (
          <>
            <Text style={styles.label}>Email</Text>
            <TextInput
              style={styles.input}
              value={email}
              onChangeText={setEmail}
              placeholder="you@brokerage.com"
              placeholderTextColor="#5b6b87"
              autoCapitalize="none"
              autoCorrect={false}
              keyboardType="email-address"
              textContentType="emailAddress"
            />

            <Text style={styles.label}>Password</Text>
            <TextInput
              style={styles.input}
              value={password}
              onChangeText={setPassword}
              placeholder="••••••••"
              placeholderTextColor="#5b6b87"
              secureTextEntry
              textContentType="password"
            />
          </>
        )}

        <Pressable
          style={[styles.primaryButton, pending ? styles.primaryButtonDisabled : null]}
          onPress={handleSubmit}
          disabled={pending}
          accessibilityRole="button"
        >
          <Text style={styles.primaryButtonText}>
            {pending ? "Verifying…" : mfaChallenge ? "Verify MFA Code" : "Sign In"}
          </Text>
        </Pressable>

        <Link href="/signup" asChild>
          <Pressable style={{ marginTop: 18, alignItems: "center" }}>
            <Text style={{ color: "#93c5fd", fontSize: 13 }}>Need an account? Sign Up</Text>
          </Pressable>
        </Link>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}
