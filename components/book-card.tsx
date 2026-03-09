import { Card, CardContent } from "@/components/ui/card";
import { Text } from "@/components/ui/text";
import { Book } from "@/lib/types/book";
import { cn } from "@/lib/utils";
import { TouchableOpacity } from "react-native";
import z from "zod/v4";
import { Image } from "./ui/image";
import { useServerStore } from "@/lib/store";
import { Link } from "expo-router";

interface BookCardProps {
  book: z.infer<typeof Book>;
  thumbnail?: string;
  className?: string;
  contentContainerClassName?: string;
}

export function BookCard({ book, thumbnail, className, contentContainerClassName }: BookCardProps) {
  const server = useServerStore((state) => state.selectedServer ? state.availableServers[state.selectedServer] : null);
  const credentials = `${server?.email}:${server?.password}`;
  const encoded = btoa(credentials);

  return (
    <Link href={`/book/${book.id}`} asChild>
      <TouchableOpacity activeOpacity={0.75}>
        <Card className={cn('w-[9.5rem] py-3', className)}>
          <CardContent className={cn('px-3', contentContainerClassName)}>
            <Image
              source={
                thumbnail ?? {
                  uri: `${server?.baseUrl}/api/v1/books/${book.id}/thumbnail`,
                  headers: { Authorization: `Basic ${encoded}` },
                }
              }
              placeholder={require('@/assets/images/icon.png')}
              className="aspect-[0.7] rounded-md w-full bg-neutral-500"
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
