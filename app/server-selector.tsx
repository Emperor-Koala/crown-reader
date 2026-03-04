import { Button } from '@/components/ui/button';
import { Text } from '@/components/ui/text';
import { useRouter } from 'expo-router';
import { View } from 'react-native';

export default function ModalScreen() {
  const router = useRouter();

  return (
    <View className="flex-1 items-center justify-center p-5">
      <Text>This is a modal</Text>
      <Button onPress={() => router.dismiss()} className="mt-4">
        <Text>Go to home screen</Text>
      </Button>
    </View>
  );
}
