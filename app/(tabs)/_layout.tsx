import FontAwesome from '@expo/vector-icons/FontAwesome';
import { Tabs } from "expo-router";

export default function TabLayout() {
  return (
    <Tabs>
      <Tabs.Screen
        options={{
          title: 'Pokemon Directory',
          tabBarIcon: ({ color }) => <FontAwesome size={28} name="home" color={color} />,
        }}
        name="index"
      />
      <Tabs.Screen
        name="favourites"
        options={{
          title: "My Favourites",
          tabBarIcon: ({ color }) => <FontAwesome size={28} name="star" color={color} />,
        }}
      />
    </Tabs>
  );
}
