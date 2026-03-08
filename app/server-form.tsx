import { Button } from '@/components/ui/button';
import { Icon } from '@/components/ui/icon';
import { Input } from '@/components/ui/input';
import { Spinner } from '@/components/ui/spinner';
import { Text } from '@/components/ui/text';
import { useServerStore, type Server } from '@/lib/store';
import { useForm } from '@tanstack/react-form';
import { useMutation } from '@tanstack/react-query';
import { Stack, useLocalSearchParams, useRouter } from 'expo-router';
import { Loader2Icon } from 'lucide-react-native';
import { useState } from 'react';
import { KeyboardAvoidingView, Platform, ScrollView, View } from 'react-native';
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
  const [connectionStatus, setConnectionStatus] = useState<{
    type: 'success' | 'error';
    message: string;
  } | null>(null);

  const isEditing = !!key;
  const existingServer = isEditing ? availableServers[key] : null;

  const { mutate: testConnection, isPending: testingConnection } = useMutation({
    mutationFn: async ({
      baseUrl,
      email,
      password,
    }: {
      baseUrl: string;
      email: string;
      password: string;
    }) => {
      const credentials = btoa(`${email}:${password}`);
      const url = new URL(`/api/v2/users/me?remember-me=false`, baseUrl);
      const abortController = new AbortController();
      setTimeout(() => abortController.abort("Request timed out"), 8000); // Bypass ios Authentication hanging issues

      const response = await fetch(url.toString(), {
        method: 'GET',
        credentials: 'omit',
        headers: {
          Authorization: `Basic ${credentials}`,
          'Content-Type': 'application/json',
        },
        signal: abortController.signal,
      });

      if (!response.ok) {
        throw new Error(`HTTP ${response.status}: ${response.statusText}`);
      }

      return true;
    },
    onSuccess: () => {
      setConnectionStatus({
        type: 'success',
        message: 'Connection succeeded',
      });
    },
    onError: (error) => {
      setConnectionStatus({
        type: 'error',
        message: error instanceof Error && error.message !== 'Aborted' ? error.message : 'Connection failed',
      });
    },
  });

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
    listeners: {
      onChange: () => {
        setConnectionStatus(null);
      },
    },
  });

  return (
    <ScrollView
      className="flex-1"
      showsVerticalScrollIndicator={false}
      automaticallyAdjustKeyboardInsets
      contentContainerClassName="p-5">
      <Stack.Screen options={{ title: isEditing ? 'Edit Server' : 'Add New Server' }} />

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
      <View className="gap-3">
        <form.Subscribe selector={(state) => [state.canSubmit]}>
          {([canSubmit]) => (
            <Button disabled={!canSubmit} onPress={() => form.handleSubmit()}>
              <Text>Save Server</Text>
            </Button>
          )}
        </form.Subscribe>

        <Button
          variant="secondary"
          className="flex-row"
          onPress={() =>
            testConnection({
              baseUrl: form.state.values.baseUrl,
              email: form.state.values.email,
              password: form.state.values.password,
            })
          }
          disabled={testingConnection}>
          {testingConnection && <Spinner />}
          <Text>Test Connection</Text>
        </Button>

        {/* Connection Status Message */}
        {connectionStatus && (
          <View className="mb-4 rounded bg-opacity-10 p-3">
            <Text
              className={`text-sm font-semibold ${
                connectionStatus.type === 'success' ? 'text-green-600' : 'text-red-600'
              }`}>
              {connectionStatus.message}
            </Text>
          </View>
        )}
      </View>
    </ScrollView>
  );
}
