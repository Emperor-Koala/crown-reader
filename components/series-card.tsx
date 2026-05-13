import { Card, CardContent } from "@/components/ui/card";
import { Text } from "@/components/ui/text";
import { TouchableOpacity, View } from "react-native";
import { Series } from '@/lib/types/series';
import z from "zod/v4";
import { Image } from 'expo-image';
import { cn } from "@/lib/utils";
import { useServerStore } from "@/lib/store";
import { Link } from "expo-router";
import { useColorScheme } from "nativewind";

interface SeriesCardProps {
  series: z.infer<typeof Series>;
  className?: string;
  contentContainerClassName?: string;
}

export function SeriesCard({ series, className, contentContainerClassName }: SeriesCardProps) {
  const { colorScheme } = useColorScheme();
  const server = useServerStore((state) => state.selectedServer ? state.availableServers[state.selectedServer] : null);
  const credentials = `${server?.email}:${server?.password}`;
  const encoded = btoa(credentials);
  
  return (
    <Link href={`/(tabs)/(browse)/series/${series.id}`} asChild>
      <TouchableOpacity activeOpacity={0.75}>
        <Card className={cn('w-[9.5rem] py-3', className)}>
          <CardContent className={cn('px-3', contentContainerClassName)}>
            <Image
              source={{
                uri: `${server?.baseUrl}/api/v1/series/${series.id}/thumbnail`,
                headers: { Authorization: `Basic ${encoded}` },
              }}
              placeholder={
                colorScheme === 'light'
                  ? require('@/assets/images/placeholder-light.png')
                  : require('@/assets/images/placeholder-dark.png')
              }
              className="aspect-[0.7] w-full rounded-md bg-neutral-500"
              placeholderContentFit="contain"
              style={{ objectFit: 'scale-down' }}
            />
            <Text className="h-16 w-full pt-2 text-lg" numberOfLines={2}>
              {series.metadata.title}
            </Text>
          </CardContent>
        </Card>
      </TouchableOpacity>
    </Link>
  );
}
