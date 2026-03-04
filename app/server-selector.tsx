import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from '@/components/ui/alert-dialog';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Icon } from '@/components/ui/icon';
import { Text } from '@/components/ui/text';
import { useServerStore } from '@/lib/store';
import { useMutation } from '@tanstack/react-query';
import { useRouter } from 'expo-router';
import { Trash2 } from 'lucide-react-native';
import { ScrollView, View } from 'react-native';

export default function ServerSelectorScreen() {
  const router = useRouter();
  const { availableServers, selectedServer, selectServer, removeServer } = useServerStore();

  const { mutate: logOutServer } = useMutation({
    mutationFn: async (key: string) => {
      const url = new URL('/api/logout', availableServers[key].baseUrl);
      await fetch(url);
    },
  });

  const handleDeleteServer = async (key: string) => {
    logOutServer(key);
    removeServer(key);
  };

  const serverEntries = Object.entries(availableServers);

  return (
    <View className="flex-1 p-5">
      <ScrollView className="flex-1" showsVerticalScrollIndicator={false}>
        {serverEntries.length === 0 ? (
          <View className="items-center justify-center py-12">
            <Text className="mb-4 text-center text-muted-foreground">
              No servers configured yet
            </Text>
            <Button onPress={() => router.push('/server-form')}>
              <Text>Add Server</Text>
            </Button>
          </View>
        ) : (
          <View className="gap-3">
            {serverEntries.map(([key, server]) => (
              <Card key={key} className="relative">
                <CardHeader className="flex flex-row items-start justify-between">
                  <View className="flex-1">
                    <CardTitle>{server.name}</CardTitle>
                    <CardDescription className="mt-2 text-foreground/70">
                      {server.baseUrl}
                    </CardDescription>
                  </View>
                  {selectedServer === key && (
                    <View className="rounded bg-primary px-2 py-1">
                      <Text className="text-xs font-semibold text-primary-foreground">
                        Selected
                      </Text>
                    </View>
                  )}
                </CardHeader>
                <CardContent>
                  <View className="flex-row gap-2">
                    <Button
                      className="flex-1"
                      variant={selectedServer === key ? 'default' : 'outline'}
                      onPress={() => {
                        selectServer(key);
                        router.dismiss();
                      }}>
                      <Text>{selectedServer === key ? 'Selected' : 'Select'}</Text>
                    </Button>
                    <Button
                      className="flex-1"
                      variant="outline"
                      onPress={() => router.push(`/server-form?key=${key}`)}>
                      <Text>Edit</Text>
                    </Button>
                    <AlertDialog>
                      <AlertDialogTrigger asChild>
                        <Button variant="outline" size="icon">
                          <Icon as={Trash2} className="size-5 text-destructive" />
                        </Button>
                      </AlertDialogTrigger>
                      <AlertDialogContent>
                        <AlertDialogHeader>
                          <AlertDialogTitle>Delete Server</AlertDialogTitle>
                          <AlertDialogDescription>
                            {`Are you sure you want to delete "${server.name}"? This action cannot be undone.`}
                          </AlertDialogDescription>
                        </AlertDialogHeader>
                        <AlertDialogFooter>
                          <AlertDialogCancel>
                            <Text>Cancel</Text>
                          </AlertDialogCancel>
                          <AlertDialogAction onPress={() => handleDeleteServer(key)}>
                            <Text>Delete</Text>
                          </AlertDialogAction>
                        </AlertDialogFooter>
                      </AlertDialogContent>
                    </AlertDialog>
                  </View>
                </CardContent>
              </Card>
            ))}
          </View>
        )}

        <Button className="mt-6" variant="secondary" onPress={() => router.push('/server-form')}>
          <Text>Add New Server</Text>
        </Button>
      </ScrollView>
    </View>
  );
}
