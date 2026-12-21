import Ionicons from '@expo/vector-icons/Ionicons';
import { Tabs } from 'expo-router';
import { fonts } from '@/constants/theme';
import { useTheme } from '@/hooks/useTheme';

type IconName = React.ComponentProps<typeof Ionicons>['name'];
const icon = (name: IconName) => ({ color, size }: { color: any; size: number }) => <Ionicons name={name} color={color} size={size} />;

export default function TabsLayout() {
  const { colors } = useTheme();
  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: colors.primary,
        tabBarInactiveTintColor: colors.textMuted,
        tabBarStyle: { backgroundColor: colors.surface, borderTopColor: colors.border, minHeight: 60 },
        tabBarLabelStyle: { fontFamily: fonts.medium, fontSize: 12 },
        tabBarAllowFontScaling: false,
      }}
    >
      <Tabs.Screen name="index" options={{ title: 'Home', tabBarIcon: icon('home'), tabBarAccessibilityLabel: 'Home' }} />
      <Tabs.Screen name="explore" options={{ title: 'Explore', tabBarIcon: icon('compass'), tabBarAccessibilityLabel: 'Explore careers' }} />
      <Tabs.Screen name="checker" options={{ title: 'Checker', tabBarIcon: icon('school'), tabBarAccessibilityLabel: 'Admission checker' }} />
      <Tabs.Screen name="mentors" options={{ title: 'Mentors', tabBarIcon: icon('people'), tabBarAccessibilityLabel: 'Mentors' }} />
      <Tabs.Screen name="profile" options={{ title: 'Profile', tabBarIcon: icon('person-circle'), tabBarAccessibilityLabel: 'Profile' }} />
    </Tabs>
  );
}
