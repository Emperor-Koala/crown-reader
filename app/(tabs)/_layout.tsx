import { Link, Tabs } from 'expo-router';
import React from 'react';
import { HapticTab } from '@/components/haptic-tab';
import { Icon } from '@/components/ui/icon';
import { DownloadIcon, SearchIcon } from 'lucide-react-native';
import { Platform } from 'react-native';
import ServerSelectorButton from '@/components/serverSelectorButton';

export const unstable_settings = {
  anchor: '(browse)',
};

export default function TabLayout() {
  return (
    <Tabs
      screenOptions={{
        tabBarButton: HapticTab,
      }}>
      <Tabs.Screen
        name="(browse)"
        options={{
          title: 'Browse',
          tabBarIcon: ({ color }) => <Icon as={SearchIcon} color={color} className="size-5" />,
          headerShown: false,
        }}
      />
      <Tabs.Screen
        name="downloads"
        options={{
          title: 'Downloads',
          tabBarIcon: ({ color }) => <Icon as={DownloadIcon} color={color} className="size-5" />,
          headerStyle: Platform.OS === 'ios' ? { height: 112 } : {},
          headerRightContainerStyle: { paddingRight: 12 },
          headerRight: ServerSelectorButton,
        }}
      />
    </Tabs>
  );
}
