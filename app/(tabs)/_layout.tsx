import { Link, Tabs } from 'expo-router';
import React from 'react';
import { HeaderOptions } from '@react-navigation/elements';
import { HapticTab } from '@/components/haptic-tab';
import { Icon } from '@/components/ui/icon';
import { DownloadIcon, ListIcon, SearchIcon } from 'lucide-react-native';
import { Button } from '@/components/ui/button';
import { Platform } from 'react-native';

export default function TabLayout() {
    const headerSettings = {
      headerTitleAlign: 'left',
      headerStyle: Platform.OS === 'ios' ? { height: 112 } : {},
      headerRightContainerStyle: { paddingRight: 12 },
      headerRight: () => (
        <Link href="/server-selector" asChild>
          <Button variant="ghost" size="icon">
            <Icon as={ListIcon} className="size-6" />
          </Button>
        </Link>
      ),
    } satisfies HeaderOptions;
    
  return (
    <Tabs
      screenOptions={{
        tabBarButton: HapticTab,
      }}>
      <Tabs.Screen
        name="index"
        options={{
          title: 'Browse',
          tabBarIcon: ({ color }) => <Icon as={SearchIcon} color={color} className="size-5" />,
          ...headerSettings,
        }}
      />
      <Tabs.Screen
        name="downloads"
        options={{
          title: 'Downloads',
          tabBarIcon: ({ color }) => <Icon as={DownloadIcon} color={color} className="size-5" />,
          ...headerSettings,
        }}
      />
    </Tabs>
  );
}
