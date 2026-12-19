import React from 'react';
import { StyleSheet, TouchableOpacity, View } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import TextComp from './TextComp';
import fontFamily from '@/styles/fontFamily';
import { moderateScale } from '@/styles/scaling';

interface Props {
    title: string;
    showBack?: boolean;
}

const HeaderComp: React.FC<Props> = ({ title, showBack = true }) => {
    const navigation = useNavigation();
    return (
        <View style={styles.container}>
            <View style={styles.side}>
                {showBack && (
                    <TouchableOpacity
                        testID="back-btn"
                        onPress={() => navigation.goBack()}
                        hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
                    >
                        <TextComp style={styles.back}>‹</TextComp>
                    </TouchableOpacity>
                )}
            </View>
            <TextComp style={styles.title}>{title}</TextComp>
            <View style={styles.side} />
        </View>
    );
};

const styles = StyleSheet.create({
    container: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        paddingHorizontal: moderateScale(16),
        paddingVertical: moderateScale(8),
    },
    side: { width: moderateScale(32) },
    back: { fontSize: moderateScale(32), lineHeight: moderateScale(34) },
    title: { fontSize: moderateScale(18), fontFamily: fontFamily.medium },
});

export default HeaderComp;
