import ButtonComp from '@/components/ButtonComp';
import HeaderComp from '@/components/HeaderComp';
import TextComp from '@/components/TextComp';
import TextInputComp from '@/components/TextInputComp';
import WrapperContainer from '@/components/WrapperContainer';
import { syncNow } from '@/helper/syncService';
import { OUTCOMES, Visit, VisitOutcome } from '@/models/Visit';
import { useDispatch } from '@/redux/hooks';
import { addVisit } from '@/redux/reducers/visits';
import { colors } from '@/styles/colors';
import { moderateScale } from '@/styles/scaling';
import { useNavigation } from '@react-navigation/native';
import React, { useState } from 'react';
import { pickShopPhotoFromGallery, takeShopPhoto } from '@/utils/photo';
import { Image, KeyboardAvoidingView, Platform, ScrollView, StyleSheet, TouchableOpacity, View } from 'react-native';

const LogVisit = () => {
  const navigation = useNavigation();
  const dispatch = useDispatch();
  const [shopName, setShopName] = useState('');
  const [outcome, setOutcome] = useState<VisitOutcome>('Sale');
  const [note, setNote] = useState('');
  const [touched, setTouched] = useState(false);
  const [photoUri, setPhotoUri] = useState<string | undefined>();

  const onPhoto = async (pick: () => Promise<string | null>) => {
    try {
      const uri = await pick();
      if (uri) setPhotoUri(uri);
    } catch (e) {
      console.log('photo error', e);
    }
  };

  const invalid = shopName.trim().length === 0;

  const onSave = () => {
    setTouched(true);
    if (invalid) return;
    const visit: Visit = {
      id: `${Date.now()}-${Math.random().toString(36).slice(2, 10)}`,
      shopName: shopName.trim(),
      outcome,
      note: note.trim(),
      createdAt: Date.now(),
      syncStatus: 'pending',
      attempts: 0,
      photoUri,
    };
    // Local save happens first (store -> AsyncStorage); sync is best-effort afterwards.
    dispatch(addVisit(visit));
    navigation.goBack();
    syncNow();
  };

  return (
    <WrapperContainer>
      <HeaderComp title="Log a visit" />
      <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        <ScrollView contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
          <TextComp text="Shop name" />
          <TextInputComp
            testID="shop-input"
            placeholder="e.g. Sharma General Store"
            value={shopName}
            onChangeText={setShopName}
            error={invalid}
            touched={touched}
          />
          {invalid && touched && <TextComp text="Shop name is required" style={{ color: colors.error }} />}

          <TextComp text="Outcome" style={styles.label} />
          <View style={styles.chips}>
            {OUTCOMES.map(o => {
              const active = o === outcome;
              return (
                <TouchableOpacity
                  key={o}
                  onPress={() => setOutcome(o)}
                  style={[
                    styles.chip,
                    { borderColor: colors.border },
                    active && { backgroundColor: colors.primary, borderColor: colors.primary },
                  ]}
                >
                  <TextComp text={o} style={active && { color: colors.white }} />
                </TouchableOpacity>
              );
            })}
          </View>

          <TextComp text="Note" style={styles.label} />
          <TextInputComp
            testID="note-input"
            placeholder="Anything worth remembering"
            value={note}
            onChangeText={setNote}
            multiline
            inputStyle={{ minHeight: moderateScale(90), textAlignVertical: 'top' }}
          />

          <TextComp text="Shop front photo (optional)" style={styles.label} />
          {photoUri && <Image source={{ uri: photoUri }} style={styles.photo} testID="photo-preview" />}
          <View style={styles.photoButtons}>
            <ButtonComp
              testID="camera-btn"
              variant="secondary"
              title="Camera"
              style={styles.half}
              onPress={() => onPhoto(takeShopPhoto)}
            />
            <ButtonComp
              testID="gallery-btn"
              variant="secondary"
              title="Gallery"
              style={styles.half}
              onPress={() => onPhoto(pickShopPhotoFromGallery)}
            />
          </View>
        </ScrollView>
        <View style={styles.footer}>
          <ButtonComp testID="save-btn" title="Save visit" onPress={onSave} />
        </View>
      </KeyboardAvoidingView>
    </WrapperContainer>
  );
};

const styles = StyleSheet.create({
  content: { padding: moderateScale(16), gap: moderateScale(8) },
  label: { marginTop: moderateScale(12) },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: moderateScale(8) },
  chip: { borderWidth: 1, borderRadius: moderateScale(20), paddingVertical: moderateScale(8), paddingHorizontal: moderateScale(16) },
  photo: { width: '100%', height: moderateScale(180), borderRadius: moderateScale(10) },
  photoButtons: { flexDirection: 'row', gap: moderateScale(12) },
  half: { flex: 1, width: undefined },
  footer: { padding: moderateScale(16) },
});

export default LogVisit;
