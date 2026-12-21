import Ionicons from '@expo/vector-icons/Ionicons';
import { Tabs } from 'expo-router';
import { Platform, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { elevation, fonts } from '@/constants/theme';
import { useTheme } from '@/hooks/useTheme';
import { useAuth } from '@/stores/auth';

type IconName = React.ComponentProps<typeof Ionicons>['name'];

export default function TabsLayout() {
  const { colors } = useTheme();
  const insets = useSafeAreaInsets();
  const isAdmin = useAuth((s) => s.profile?.role === 'admin');

  const icon = (name: IconName) => ({ color, focused }: { color: any; focused: boolean }) => (
    <View style={{ alignItems: 'center', justifyContent: 'center', width: 52, height: 32, borderRadius: 16,
      backgroundColor: focused ? colors.primary + '1F' : 'transparent' }}>
      <Ionicons name={focused ? name : (`${name}-outline` as IconName)} color={color} size={22} />
    </View>
  );

  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: colors.primary,
        tabBarInactiveTintColor: colors.textMuted,
        tabBarStyle: {
          backgroundColor: colors.surface,
          borderTopWidth: 0,
          height: 66 + insets.bottom,
          paddingTop: 8,
          paddingBottom: Math.max(insets.bottom, Platform.OS === 'android' ? 10 : 0),
          borderTopLeftRadius: 24,
          borderTopRightRadius: 24,
          position: 'absolute',
          ...elevation(colors.shadow, 2),
        },
        tabBarLabelStyle: { fontFamily: fonts.medium, fontSize: 11, marginTop: 2 },
        tabBarAllowFontScaling: false,
        sceneStyle: { backgroundColor: colors.background, paddingBottom: 60 + insets.bottom },
      }}
    >
      <Tabs.Screen name="index" options={{ title: 'Home', tabBarIcon: icon('home'), tabBarAccessibilityLabel: 'Home' }} />
      <Tabs.Screen name="explore" options={{ title: 'Explore', tabBarIcon: icon('compass'), tabBarAccessibilityLabel: 'Explore careers' }} />
      <Tabs.Screen name="checker" options={{ title: 'Checker', tabBarIcon: icon('school'), tabBarAccessibilityLabel: 'Admission checker' }} />
      <Tabs.Screen name="mentors" options={{ title: 'Mentors', tabBarIcon: icon('people'), tabBarAccessibilityLabel: 'Mentors' }} />
      <Tabs.Screen name="admin" options={{ title: 'Admin', href: isAdmin ? undefined : null, tabBarIcon: icon('shield-checkmark'), tabBarAccessibilityLabel: 'Admin' }} />
      <Tabs.Screen name="profile" options={{ title: 'Profile', tabBarIcon: icon('person-circle'), tabBarAccessibilityLabel: 'Profile' }} />
    </Tabs>
  );
}
