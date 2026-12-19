import React from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import LogVisit from '@/screens/LogVisit';
import TodayVisits from '@/screens/TodayVisits';

export type RootStackParamList = {
    TodayVisits: undefined;
    LogVisit: undefined;
};

const Stack = createNativeStackNavigator<RootStackParamList>();

const Routes = () => (
    <NavigationContainer>
        <Stack.Navigator screenOptions={{ headerShown: false }} id={undefined}>
            <Stack.Screen name="TodayVisits" component={TodayVisits} />
            <Stack.Screen name="LogVisit" component={LogVisit} />
        </Stack.Navigator>
    </NavigationContainer>
);

export default Routes;
