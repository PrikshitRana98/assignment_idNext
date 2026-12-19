import HeaderComp from '@/components/HeaderComp';
import ButtonComp from '@/components/ButtonComp';
import TextComp from '@/components/TextComp';
import WrapperContainer from '@/components/WrapperContainer';
import { syncNow } from '@/helper/syncService';
import { SyncStatus, Visit } from '@/models/Visit';
import { useSelector } from '@/redux/hooks';
import { colors } from '@/styles/colors';
import fontFamily from '@/styles/fontFamily';
import { moderateScale } from '@/styles/scaling';
import NetInfo from '@react-native-community/netinfo';
import { useNavigation } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { RootStackParamList } from '@/navigation/Routes';
import React, { useEffect, useMemo, useState } from 'react';
import { FlatList, Image, RefreshControl, StyleSheet, TouchableOpacity, View } from 'react-native';

const STATUS: Record<SyncStatus, { label: string; color: string }> = {
  pending: { label: 'Pending', color: colors.warning },
  synced: { label: 'Synced', color: colors.success },
  failed: { label: 'Failed - tap to retry', color: colors.error },
};

const isToday = (ts: number) => new Date(ts).toDateString() === new Date().toDateString();

const TodayVisits = () => {
  const navigation = useNavigation<NativeStackNavigationProp<RootStackParamList>>();
  const { items, syncing } = useSelector(s => s.visits);
  const [offline, setOffline] = useState(false);

  useEffect(() => NetInfo.addEventListener(s => setOffline(s.isConnected === false)), []);

  const today = useMemo(() => items.filter(v => isToday(v.createdAt)), [items]);
  const unsynced = items.filter(v => v.syncStatus !== 'synced').length;

  const renderItem = ({ item }: { item: Visit }) => {
    const st = STATUS[item.syncStatus];
    return (
      <TouchableOpacity
        activeOpacity={item.syncStatus === 'failed' ? 0.6 : 1}
        onPress={() => item.syncStatus === 'failed' && syncNow()}
        style={[styles.card, { backgroundColor: colors.surface, borderColor: colors.border }]}
      >
        <View style={styles.row}>
          <TextComp text={item.shopName} style={styles.shop} />
          <TextComp
            text={new Date(item.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
            style={{ color: colors.textSecondary }}
          />
        </View>
        <TextComp text={item.outcome} style={{ color: colors.info }} />
        {!!item.photoUri && <Image source={{ uri: item.photoUri }} style={styles.thumb} />}
        {!!item.note && <TextComp text={item.note} style={{ color: colors.textSecondary }} />}
        <View style={styles.badgeRow}>
          <View style={[styles.dot, { backgroundColor: st.color }]} />
          <TextComp text={st.label} style={{ color: st.color, fontFamily: fontFamily.medium }} />
        </View>
      </TouchableOpacity>
    );
  };

  return (
    <WrapperContainer>
      <HeaderComp title="Today's visits" showBack={false} />
      {offline && (
        <View style={[styles.banner, { backgroundColor: colors.warning }]}>
          <TextComp text="You're offline. Visits are saved on this phone and will sync later." style={styles.bannerText} />
        </View>
      )}
      {unsynced > 0 && (
        <TextComp text={`${unsynced} visit${unsynced > 1 ? 's' : ''} waiting to sync`} style={[styles.counter, { color: colors.textSecondary }]} />
      )}
      <FlatList
        data={today}
        keyExtractor={v => v.id}
        renderItem={renderItem}
        contentContainerStyle={styles.list}
        refreshControl={<RefreshControl refreshing={syncing} onRefresh={syncNow} />}
        ListEmptyComponent={<TextComp text="No visits logged today yet." style={[styles.empty, { color: colors.textSecondary }]} />}
      />
      <View style={styles.footer}>
        <ButtonComp testID="log-btn" title="Log a visit" onPress={() => navigation.navigate('LogVisit')} />
      </View>
    </WrapperContainer>
  );
};

const styles = StyleSheet.create({
  list: { padding: moderateScale(16), gap: moderateScale(12), flexGrow: 1 },
  card: { borderWidth: 1, borderRadius: moderateScale(10), padding: moderateScale(14), gap: moderateScale(4) },
  thumb: { width: moderateScale(64), height: moderateScale(64), borderRadius: moderateScale(8), marginTop: moderateScale(6) },
  row: { flexDirection: 'row', justifyContent: 'space-between' },
  shop: { fontFamily: fontFamily.bold, fontSize: moderateScale(16) },
  badgeRow: { flexDirection: 'row', alignItems: 'center', gap: moderateScale(6), marginTop: moderateScale(6) },
  dot: { width: 8, height: 8, borderRadius: 4 },
  banner: { padding: moderateScale(10), marginTop: moderateScale(8) },
  bannerText: { color: colors.black, textAlign: 'center' },
  counter: { paddingHorizontal: moderateScale(16), paddingTop: moderateScale(8) },
  empty: { textAlign: 'center', marginTop: moderateScale(60) },
  footer: { padding: moderateScale(16) },
});

export default TodayVisits;
