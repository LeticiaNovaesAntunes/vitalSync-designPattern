import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  ScrollView,
  Image,
  Alert,
  KeyboardAvoidingView,
  Platform,
  TouchableWithoutFeedback,
  Keyboard,
  ActivityIndicator,
} from 'react-native';
import * as ImagePicker from 'expo-image-picker';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { api } from '../../../lib/api';
import { setUser, clearSession, SessionUser } from '../../../lib/session';

export default function ProfileScreen() {
  const [name, setName] = useState('');
  const [telefone, setTelefone] = useState('');
  const [email, setEmail] = useState('');
  const [senha, setSenha] = useState('');
  const [idade, setIdade] = useState('');
  const [altura, setAltura] = useState('');
  const [imc, setImc] = useState<number | null>(null);
  const [image, setImage] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const router = useRouter();

  useEffect(() => {
    (async () => {
      try {
        const data = await api<SessionUser>('/api/users/me', { auth: true });
        setName(data.name ?? '');
        setTelefone(data.phone ?? '');
        setEmail(data.email ?? '');
        setIdade(data.age != null ? String(data.age) : '');
        setAltura(data.altura != null ? String(data.altura) : '');
        setImc(data.imc ?? null);
        await setUser(data);
      } catch {
        Alert.alert('Sessão expirada', 'Faça login novamente.');
        await clearSession();
        router.replace('/');
      }
    })();
  }, []);

  const pickImage = async () => {
    const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (status !== 'granted') {
      Alert.alert('Permissão necessária', 'Permita o acesso à galeria para escolher uma foto.');
      return;
    }
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      allowsEditing: true,
      aspect: [1, 1],
      quality: 1,
    });
    if (!result.canceled) setImage(result.assets[0].uri);
  };

  const updateUserData = async () => {
    Keyboard.dismiss();
    setSaving(true);
    try {
      const body: Record<string, unknown> = {
        name,
        phone: telefone,
        email,
        age: idade ? parseInt(idade, 10) : undefined,
        altura: altura ? parseFloat(altura) : undefined,
      };
      if (senha) body.password = senha;

      const updated = await api<SessionUser>('/api/users/me', { method: 'PUT', auth: true, body });
      await setUser(updated);
      setImc(updated.imc ?? null);
      setSenha('');
      Alert.alert('Sucesso', 'Dados atualizados com sucesso!');
    } catch (err: any) {
      Alert.alert('Erro ao atualizar', err?.message ?? String(err));
    } finally {
      setSaving(false);
    }
  };

  return (
    <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <TouchableWithoutFeedback onPress={Keyboard.dismiss} accessible={false}>
        <ScrollView contentContainerStyle={styles.scrollContainer} keyboardShouldPersistTaps="handled">
          <View style={styles.topBar}>
            <TouchableOpacity style={styles.backButton} onPress={() => router.push('/charts/page')}>
              <Ionicons name="arrow-back" size={22} color="#2c3e50" />
              <Text style={styles.backText}>Voltar</Text>
            </TouchableOpacity>
          </View>

          <Text style={styles.title}>Meu perfil</Text>

          <TouchableOpacity onPress={pickImage} style={styles.avatarWrap}>
            {image ? (
              <Image source={{ uri: image }} style={styles.avatar} />
            ) : (
              <View style={styles.avatarPlaceholder}>
                <Ionicons name="camera-outline" size={28} color="#7f8c8d" />
                <Text style={styles.avatarText}>Foto</Text>
              </View>
            )}
          </TouchableOpacity>

          {imc != null && (
            <View style={styles.imcBadge}>
              <Ionicons name="body-outline" size={18} color="#2c3e50" />
              <Text style={styles.imcText}>Seu IMC atual: {imc.toFixed(1)}</Text>
            </View>
          )}

          <Field label="Nome completo" icon="person-outline" value={name} onChangeText={setName} />
          <Field label="Idade" icon="calendar-outline" value={idade} onChangeText={setIdade} keyboardType="numeric" />
          <Field label="Telefone" icon="call-outline" value={telefone} onChangeText={setTelefone} keyboardType="phone-pad" />
          <Field label="E-mail" icon="mail-outline" value={email} onChangeText={setEmail} keyboardType="email-address" autoCapitalize="none" />

          <Field label="Altura (cm)" icon="resize-outline" value={altura} onChangeText={setAltura} keyboardType="numeric" />
          <Text style={styles.hint}>
            <Ionicons name="information-circle-outline" size={13} color="#7f8c8d" /> O peso é registrado em “Medir” e acompanhado nos gráficos.
          </Text>

          <Field label="Nova senha (opcional)" icon="lock-closed-outline" value={senha} onChangeText={setSenha} secureTextEntry />

          <TouchableOpacity onPress={() => router.push('/forgot/senha/pass')}>
            <Text style={styles.forgotLink}>Esqueceu a senha?</Text>
          </TouchableOpacity>

          <TouchableOpacity style={styles.saveButton} onPress={updateUserData} disabled={saving}>
            {saving ? <ActivityIndicator color="#fff" /> : (
              <>
                <Ionicons name="save-outline" size={20} color="#fff" />
                <Text style={styles.saveButtonText}>Salvar alterações</Text>
              </>
            )}
          </TouchableOpacity>
        </ScrollView>
      </TouchableWithoutFeedback>
    </KeyboardAvoidingView>
  );
}

function Field(props: {
  label: string;
  icon: any;
  value: string;
  onChangeText: (t: string) => void;
  keyboardType?: any;
  secureTextEntry?: boolean;
  autoCapitalize?: any;
}) {
  return (
    <View style={styles.fieldWrap}>
      <Text style={styles.label}>{props.label}</Text>
      <View style={styles.inputWrap}>
        <Ionicons name={props.icon} size={18} color="#7f8c8d" style={styles.inputIcon} />
        <TextInput
          style={styles.input}
          value={props.value}
          onChangeText={props.onChangeText}
          keyboardType={props.keyboardType}
          secureTextEntry={props.secureTextEntry}
          autoCapitalize={props.autoCapitalize}
        />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  scrollContainer: { flexGrow: 1, padding: 20, paddingTop: 48, backgroundColor: '#fff' },
  topBar: { flexDirection: 'row', marginBottom: 8 },
  backButton: { flexDirection: 'row', alignItems: 'center', gap: 4, padding: 4 },
  backText: { color: '#2c3e50', fontWeight: '600', fontSize: 16 },
  title: { fontSize: 24, fontWeight: 'bold', marginBottom: 16, textAlign: 'center', color: '#2c3e50' },
  avatarWrap: { alignSelf: 'center', marginBottom: 16 },
  avatar: { width: 110, height: 110, borderRadius: 55 },
  avatarPlaceholder: {
    width: 110, height: 110, borderRadius: 55, backgroundColor: '#ecf0f1',
    justifyContent: 'center', alignItems: 'center',
  },
  avatarText: { color: '#7f8c8d', fontSize: 12, marginTop: 2 },
  imcBadge: {
    flexDirection: 'row', alignItems: 'center', gap: 6, alignSelf: 'center',
    backgroundColor: '#ecf0f1', paddingHorizontal: 14, paddingVertical: 8, borderRadius: 20, marginBottom: 16,
  },
  imcText: { color: '#2c3e50', fontWeight: '600' },
  fieldWrap: { marginBottom: 12 },
  label: { fontSize: 13, color: '#7f8c8d', marginBottom: 4, marginLeft: 2 },
  rowFields: { flexDirection: 'row', gap: 12 },
  inputWrap: { flexDirection: 'row', alignItems: 'center', position: 'relative' },
  inputIcon: { position: 'absolute', left: 12, zIndex: 1 },
  input: {
    flex: 1, height: 48, backgroundColor: '#F9F9F9', borderRadius: 10,
    paddingLeft: 38, paddingRight: 12, borderWidth: 1, borderColor: '#ddd', fontSize: 16,
  },
  hint: { fontSize: 12, color: '#7f8c8d', marginBottom: 12, marginTop: -4 },
  forgotLink: { color: '#2980b9', fontWeight: '600', marginTop: 6, marginBottom: 20, alignSelf: 'flex-start' },
  saveButton: {
    flexDirection: 'row', gap: 8, backgroundColor: '#2ecc71', height: 52,
    justifyContent: 'center', alignItems: 'center', borderRadius: 10, marginBottom: 30,
  },
  saveButtonText: { color: '#fff', fontSize: 16, fontWeight: 'bold' },
});
