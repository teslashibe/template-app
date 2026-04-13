import { useState } from "react";
import { Alert, KeyboardAvoidingView, Platform, View } from "react-native";
import { useRouter } from "expo-router";

import { Button } from "@/components/ui/Button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/Card";
import { Input } from "@/components/ui/Input";
import { Text } from "@/components/ui/Text";
import { useAuthSession } from "@/providers/AuthSessionProvider";

export default function WelcomeScreen() {
  const router = useRouter();
  const { login, verifyCode } = useAuthSession();

  const [step, setStep] = useState<"email" | "code">("email");
  const [email, setEmail] = useState("");
  const [code, setCode] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const sendCode = async () => {
    if (!email.trim()) {
      Alert.alert("Email required", "Enter your email address to continue.");
      return;
    }
    setSubmitting(true);
    try {
      await login(email.trim());
      setStep("code");
    } catch (error) {
      const message = error instanceof Error ? error.message : "Failed to send verification code";
      Alert.alert("Unable to send code", message);
    } finally {
      setSubmitting(false);
    }
  };

  const confirmCode = async () => {
    if (!code.trim()) {
      Alert.alert("Code required", "Enter the 6-digit verification code.");
      return;
    }
    setSubmitting(true);
    try {
      await verifyCode(email.trim(), code.trim());
      router.replace("/(app)");
    } catch (error) {
      const message = error instanceof Error ? error.message : "Invalid code";
      Alert.alert("Verification failed", message);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <KeyboardAvoidingView
      className="flex-1 items-center justify-center bg-background px-5"
      behavior={Platform.OS === "ios" ? "padding" : undefined}
    >
      <Card className="w-full max-w-md">
        <CardHeader>
          <CardTitle>{step === "email" ? "Sign in with magic link" : "Enter verification code"}</CardTitle>
          <CardDescription>
            {step === "email"
              ? "Use your email to receive a secure one-time code."
              : `We sent a code to ${email}. Enter it below to continue.`}
          </CardDescription>
        </CardHeader>
        <CardContent>
          {step === "email" ? (
            <View className="gap-4">
              <Input
                label="Email"
                autoCapitalize="none"
                autoCorrect={false}
                keyboardType="email-address"
                returnKeyType="go"
                value={email}
                onChangeText={setEmail}
                onSubmitEditing={sendCode}
                placeholder="you@example.com"
              />
              <Button loading={submitting} onPress={sendCode}>
                Send code
              </Button>
            </View>
          ) : (
            <View className="gap-4">
              <Input
                label="Code"
                value={code}
                onChangeText={setCode}
                keyboardType="number-pad"
                returnKeyType="go"
                maxLength={6}
                onSubmitEditing={confirmCode}
                placeholder="123456"
              />
              <Button loading={submitting} onPress={confirmCode}>
                Verify
              </Button>
              <Button variant="ghost" size="sm" onPress={sendCode}>
                Resend code
              </Button>
            </View>
          )}
        </CardContent>
      </Card>
      <Text variant="muted" className="mt-4 text-center">
        Template App uses passwordless authentication with short-lived verification codes.
      </Text>
    </KeyboardAvoidingView>
  );
}
