import { router } from "expo-router";
import React, { useState } from "react";
import {
    StyleSheet,
    Text,
    TextInput,
    TouchableOpacity,
    View,
    KeyboardAvoidingView,
    Platform,
    TouchableWithoutFeedback,
    Keyboard,
    ScrollView,
    ActivityIndicator,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { api } from "../lib/api";
import { saveSession } from "../lib/session";

const LoginScreen = () => {
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [showPassword, setShowPassword] = useState(false);
    const [focusedInput, setFocusedInput] = useState<string | null>(null);
    const [loading, setLoading] = useState(false);

    const handleLogin = async () => {
        if (!email || !password) {
            alert("Preencha e-mail e senha.");
            return;
        }
        Keyboard.dismiss();
        setLoading(true);
        try {
            const result = await api<{
                accessToken: string;
                user: any;
            }>("/api/auth/login", {
                method: "POST",
                body: { email, password },
            });
            await saveSession(result.accessToken, result.user);
            router.replace("/charts/page");
        } catch (error: any) {
            alert(error?.message ?? "Não foi possível entrar");
        } finally {
            setLoading(false);
        }
    };

    return (
        <KeyboardAvoidingView
            style={{ flex: 1 }}
            behavior={Platform.OS === "ios" ? "padding" : undefined}
        >
            <TouchableWithoutFeedback onPress={Keyboard.dismiss} accessible={false}>
                <ScrollView
                    contentContainerStyle={styles.container}
                    keyboardShouldPersistTaps="handled"
                >
                    <View style={styles.logoWrap}>
                        <Ionicons name="heart-circle" size={64} color="#2ecc71" />
                        <Text style={styles.title}>VitalSync</Text>
                        <Text style={styles.subtitle}>Acompanhe sua saúde</Text>
                    </View>

                    <View style={styles.inputWrap}>
                        <Ionicons name="mail-outline" size={20} color="#7f8c8d" style={styles.inputIcon} />
                        <TextInput
                            style={[styles.input, focusedInput === "email" && styles.inputFocused]}
                            placeholder="E-mail"
                            value={email}
                            onChangeText={setEmail}
                            keyboardType="email-address"
                            autoCapitalize="none"
                            onFocus={() => setFocusedInput("email")}
                            onBlur={() => setFocusedInput(null)}
                        />
                    </View>

                    <View style={styles.inputWrap}>
                        <Ionicons name="lock-closed-outline" size={20} color="#7f8c8d" style={styles.inputIcon} />
                        <TextInput
                            style={[styles.input, focusedInput === "password" && styles.inputFocused]}
                            placeholder="Senha"
                            secureTextEntry={!showPassword}
                            value={password}
                            onChangeText={setPassword}
                            onFocus={() => setFocusedInput("password")}
                            onBlur={() => setFocusedInput(null)}
                        />
                        <TouchableOpacity onPress={() => setShowPassword(!showPassword)} style={styles.eyeButton}>
                            <Ionicons name={showPassword ? "eye-off-outline" : "eye-outline"} size={22} color="#7f8c8d" />
                        </TouchableOpacity>
                    </View>

                    <View style={styles.optionsContainer}>
                        <TouchableOpacity onPress={() => router.push("/forgot/senha/pass")}>
                            <Text style={styles.optionText}>Esqueceu a senha?</Text>
                        </TouchableOpacity>
                        <TouchableOpacity onPress={() => router.push("/auth/signup/page")}>
                            <Text style={styles.optionText}>Cadastrar</Text>
                        </TouchableOpacity>
                    </View>

                    <TouchableOpacity style={styles.primaryButton} onPress={handleLogin} disabled={loading}>
                        {loading ? (
                            <ActivityIndicator color="#fff" />
                        ) : (
                            <>
                                <Ionicons name="log-in-outline" size={20} color="#fff" />
                                <Text style={styles.primaryButtonText}>Entrar</Text>
                            </>
                        )}
                    </TouchableOpacity>
                </ScrollView>
            </TouchableWithoutFeedback>
        </KeyboardAvoidingView>
    );
};

export default LoginScreen;

const styles = StyleSheet.create({
    container: {
        flexGrow: 1,
        justifyContent: "center",
        backgroundColor: "#fff",
        paddingHorizontal: 24,
        paddingVertical: 40,
    },
    logoWrap: {
        alignItems: "center",
        marginBottom: 40,
    },
    title: {
        fontSize: 28,
        fontWeight: "bold",
        color: "#2c3e50",
        marginTop: 8,
    },
    subtitle: {
        fontSize: 14,
        color: "#7f8c8d",
        marginTop: 4,
    },
    inputWrap: {
        flexDirection: "row",
        alignItems: "center",
        position: "relative",
        marginBottom: 14,
    },
    inputIcon: {
        position: "absolute",
        left: 12,
        zIndex: 1,
    },
    input: {
        flex: 1,
        height: 50,
        borderColor: "#ddd",
        borderWidth: 2,
        borderRadius: 10,
        paddingLeft: 40,
        paddingRight: 40,
        backgroundColor: "#F9F9F9",
        fontSize: 16,
    },
    inputFocused: {
        borderColor: "#2ecc71",
    },
    eyeButton: {
        position: "absolute",
        right: 12,
    },
    optionsContainer: {
        flexDirection: "row",
        justifyContent: "space-between",
        marginBottom: 24,
        marginTop: 4,
    },
    optionText: {
        color: "#2980b9",
        fontWeight: "600",
    },
    primaryButton: {
        flexDirection: "row",
        gap: 8,
        backgroundColor: "#2ecc71",
        paddingVertical: 15,
        borderRadius: 10,
        alignItems: "center",
        justifyContent: "center",
    },
    primaryButtonText: {
        color: "#fff",
        fontWeight: "bold",
        fontSize: 16,
    },
});
