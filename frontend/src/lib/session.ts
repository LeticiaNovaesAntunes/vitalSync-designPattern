import AsyncStorage from '@react-native-async-storage/async-storage';

const TOKEN_KEY = '@vitalsync/token';
const USER_KEY = '@vitalsync/user';

export interface SessionUser {
  id: string;
  name: string;
  email: string;
  phone: string;
  age: number;
  altura?: number | null;
  peso?: number | null;
  imc?: number | null;
}

export async function saveSession(token: string, user: SessionUser) {
  await AsyncStorage.multiSet([
    [TOKEN_KEY, token],
    [USER_KEY, JSON.stringify(user)],
  ]);
}

export async function getToken(): Promise<string | null> {
  return AsyncStorage.getItem(TOKEN_KEY);
}

export async function getUser(): Promise<SessionUser | null> {
  const raw = await AsyncStorage.getItem(USER_KEY);
  return raw ? (JSON.parse(raw) as SessionUser) : null;
}

export async function setUser(user: SessionUser) {
  await AsyncStorage.setItem(USER_KEY, JSON.stringify(user));
}

export async function clearSession() {
  await AsyncStorage.multiRemove([TOKEN_KEY, USER_KEY]);
}
