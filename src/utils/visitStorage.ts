import AsyncStorage from '@react-native-async-storage/async-storage';
import { Visit } from '@/models/Visit';

const KEY = 'VISITS_V1';

export const loadVisits = async (): Promise<Visit[]> => {
  try {
    const raw = await AsyncStorage.getItem(KEY);
    return raw ? (JSON.parse(raw) as Visit[]) : [];
  } catch (e) {
    console.log('loadVisits error', e);
    return [];
  }
};

export const saveVisits = async (visits: Visit[]): Promise<void> => {
  try {
    await AsyncStorage.setItem(KEY, JSON.stringify(visits));
  } catch (e) {
    console.log('saveVisits error', e);
  }
};
