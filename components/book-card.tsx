import { Card, CardContent } from "@/components/ui/card";
import { Text } from "@/components/ui/text";
import { Book } from "@/lib/types/book";
import { cn } from "@/lib/utils";
import { TouchableOpacity } from "react-native";
import z from "zod/v4";
import { Image } from "./ui/image";
import { useServerStore } from "@/lib/store";
import { Link } from "expo-router";
import { Paths, File } from "expo-file-system";
import { useColorScheme } from "nativewind";

interface BookCardProps {
  book: z.infer<typeof Book>;
  className?: string;
  contentContainerClassName?: string;
  offline?: boolean;
}

export function BookCard({ book, className, contentContainerClassName, offline }: BookCardProps) {
  const { colorScheme } = useColorScheme();
  const server = useServerStore((state) => state.selectedServer ? state.availableServers[state.selectedServer] : null);
  const credentials = `${server?.email}:${server?.password}`;
  const encoded = btoa(credentials);

  return (
    <Link
      href={offline ? `/(tabs)/downloads/${book.id}` : `/(tabs)/(browse)/book/${book.id}`}
      asChild
    >
      <TouchableOpacity activeOpacity={0.75}>
        <Card className={cn('w-[9.5rem] py-3', className)}>
          <CardContent className={cn('px-3', contentContainerClassName)}>
            <Image
              source={
                offline
                  ? { 
                    uri: Paths.join(Paths.document, `${book.id}.jpg`)
                  }
                  : {
                    uri: `${server?.baseUrl}/api/v1/books/${book.id}/thumbnail`,
                    headers: { Authorization: `Basic ${encoded}` },
                  }
              }
              placeholder={
                colorScheme === 'light' 
                  ? require('@/assets/images/placeholder-light.png') 
                  : require('@/assets/images/placeholder-dark.png')
              }
              className="aspect-[0.7] w-full rounded-md bg-neutral-500"
              placeholderContentFit="contain"
            />
            <Text className="h-16 w-full pt-2 text-lg" numberOfLines={2}>
              {book.metadata.title}
            </Text>
          </CardContent>
        </Card>
      </TouchableOpacity>
    </Link>
  );
}
