import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Text } from '@/components/ui/text';
import { useServerStore, type Server } from '@/lib/store';
import { useForm } from '@tanstack/react-form';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { ScrollView, View } from 'react-native';
import { z } from 'zod/v4';

const serverFormSchema = z.object({
  name: z.string().min(1, 'Server name is required').trim(),
  baseUrl: z.url('Invalid URL format').trim(),
  email: z.email('Invalid email format'),
  password: z.string().min(1, 'Password is required'),
});

export default function ServerFormScreen() {
  const router = useRouter();
  const { key } = useLocalSearchParams<{ key?: string }>();
  const { availableServers, addServer, editServer } = useServerStore();

  const isEditing = !!key;
  const existingServer = isEditing ? availableServers[key] : null;

  const form = useForm({
    defaultValues: {
      name: existingServer?.name ?? '',
      baseUrl: existingServer?.baseUrl ?? '',
      email: existingServer?.email ?? '',
      password: existingServer?.password ?? '',
    },
    onSubmit: async ({ value }) => {
      if (isEditing && key) {
        editServer(key, value as Server);
      } else {
        // Generate a unique key based on server name and timestamp
        const newKey = `${value.name.toLowerCase().replace(/\s+/g, '-')}-${Date.now()}`;
        addServer(newKey, value as Server);
      }
      router.back();
    },
    validators: {
      onChange: serverFormSchema,
    },
  });

  return (
    <View className="flex-1 p-5">
      <ScrollView
        className="flex-1"
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ paddingBottom: 20 }}>
        <Text className="mb-6 text-2xl font-bold">
          {isEditing ? 'Edit Server' : 'Add New Server'}
        </Text>

        {/* Server Name */}
        <form.Field name="name">
          {(field) => (
            <View className="mb-4">
              <Text className="mb-2 font-semibold">Server Name</Text>
              <Input
                placeholder="e.g., My Library"
                value={field.state.value}
                onChangeText={(text) => field.handleChange(text)}
                editable={true}
              />
              {!!field.state.meta.errors.length && (
                <Text className="mt-1 text-sm text-destructive">
                  {field.state.meta.errors[0]?.message || String(field.state.meta.errors[0])}
                </Text>
              )}
            </View>
          )}
        </form.Field>

        {/* Base URL */}
        <form.Field name="baseUrl">
          {(field) => (
            <View className="mb-4">
              <Text className="mb-2 font-semibold">Base URL</Text>
              <Input
                placeholder="https://example.com"
                value={field.state.value}
                onChangeText={(text) => field.handleChange(text)}
                autoCapitalize="none"
                keyboardType="url"
                editable={true}
              />
              {!!field.state.meta.errors.length && (
                <Text className="mt-1 text-sm text-destructive">
                  {field.state.meta.errors[0]?.message || String(field.state.meta.errors[0])}
                </Text>
              )}
            </View>
          )}
        </form.Field>

        {/* Email */}
        <form.Field name="email">
          {(field) => (
            <View className="mb-4">
              <Text className="mb-2 font-semibold">Email</Text>
              <Input
                placeholder="user@example.com"
                value={field.state.value}
                onChangeText={(text) => field.handleChange(text)}
                autoCapitalize="none"
                keyboardType="email-address"
                editable={true}
              />
              {!!field.state.meta.errors.length && (
                <Text className="mt-1 text-sm text-destructive">
                  {field.state.meta.errors[0]?.message || String(field.state.meta.errors[0])}
                </Text>
              )}
            </View>
          )}
        </form.Field>

        {/* Password */}
        <form.Field name="password">
          {(field) => (
            <View className="mb-6">
              <Text className="mb-2 font-semibold">Password</Text>
              <Input
                placeholder="Enter password"
                value={field.state.value}
                onChangeText={(text) => field.handleChange(text)}
                secureTextEntry={true}
                editable={true}
              />
              {!!field.state.meta.errors.length && (
                <Text className="mt-1 text-sm text-destructive">
                  {field.state.meta.errors[0]?.message || String(field.state.meta.errors[0])}
                </Text>
              )}
            </View>
          )}
        </form.Field>

        {/* Action Buttons */}
        <View className="flex-row gap-3">
          <Button variant="secondary">
            <Text>Test</Text>
          </Button>
          <Button onPress={() => form.handleSubmit()}>
            <Text>{isEditing ? 'Update Server' : 'Create Server'}</Text>
          </Button>
        </View>
      </ScrollView>
    </View>
  );
}
