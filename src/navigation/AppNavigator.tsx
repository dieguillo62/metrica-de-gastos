// ============================================================
// NAVEGACIÓN — MÉTRICA DE GASTOS
// AGENTE 2 — UI Engineer
// ============================================================

import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { NavigationContainer } from '@react-navigation/native';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { createStackNavigator } from '@react-navigation/stack';
import { MaterialIcons } from '@expo/vector-icons';
import { colors, typography } from '../components/common/theme';

// Screens
import HomeScreen      from '../screens/HomeScreen';
import AddExpenseScreen from '../screens/AddExpenseScreen';
import HistoryScreen   from '../screens/HistoryScreen';
import MetricsScreen   from '../screens/MetricsScreen';

export type RootTabParamList = {
  Home:       undefined;
  Add:        { expenseId?: string } | undefined;
  History:    undefined;
  Metrics:    undefined;
};

const Tab = createBottomTabNavigator<RootTabParamList>();

function TabIcon({
  name,
  focused,
}: {
  name: string;
  focused: boolean;
}) {
  return (
    <MaterialIcons
      name={name as keyof typeof MaterialIcons.glyphMap}
      size={24}
      color={focused ? colors.primary : colors.textMuted}
    />
  );
}

export default function AppNavigator() {
  return (
    <NavigationContainer>
      <Tab.Navigator
        screenOptions={{
          headerShown:     false,
          tabBarStyle:     styles.tabBar,
          tabBarLabelStyle: styles.tabLabel,
          tabBarActiveTintColor:   colors.primary,
          tabBarInactiveTintColor: colors.textMuted,
        }}
      >
        <Tab.Screen
          name="Home"
          component={HomeScreen}
          options={{
            tabBarLabel: 'Inicio',
            tabBarIcon: ({ focused }) => <TabIcon name="home" focused={focused} />,
          }}
        />
        <Tab.Screen
          name="Add"
          component={AddExpenseScreen}
          options={{
            tabBarLabel: 'Agregar',
            tabBarIcon: ({ focused }) => (
              <View style={[styles.addBtn, focused && styles.addBtnActive]}>
                <MaterialIcons name="add" size={28} color="#fff" />
              </View>
            ),
          }}
        />
        <Tab.Screen
          name="History"
          component={HistoryScreen}
          options={{
            tabBarLabel: 'Historial',
            tabBarIcon: ({ focused }) => <TabIcon name="history" focused={focused} />,
          }}
        />
        <Tab.Screen
          name="Metrics"
          component={MetricsScreen}
          options={{
            tabBarLabel: 'Métricas',
            tabBarIcon: ({ focused }) => <TabIcon name="bar-chart" focused={focused} />,
          }}
        />
      </Tab.Navigator>
    </NavigationContainer>
  );
}

const styles = StyleSheet.create({
  tabBar: {
    backgroundColor: colors.bgCard,
    borderTopColor:  colors.border,
    borderTopWidth:  1,
    height:          64,
    paddingBottom:   8,
  },
  tabLabel: {
    ...typography.label,
  },
  addBtn: {
    width:          54,
    height:         54,
    borderRadius:   27,
    backgroundColor: colors.primary,
    alignItems:     'center',
    justifyContent: 'center',
    marginTop:      -16,
    shadowColor:    colors.primary,
    shadowOffset:   { width: 0, height: 4 },
    shadowOpacity:  0.5,
    shadowRadius:   8,
    elevation:      8,
  },
  addBtnActive: {
    backgroundColor: colors.primaryVariant,
  },
});
