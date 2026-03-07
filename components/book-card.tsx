import { Card, CardContent } from "@/components/ui/card";
import { Text } from "@/components/ui/text";
import { Book } from "@/lib/types/book";
import { cn } from "@/lib/utils";
import { TouchableOpacity } from "react-native";
import z from "zod/v4";

interface BookCardProps {
  book: z.infer<typeof Book>;
  className?: string;
  contentContainerClassName?: string;
}

export function BookCard({ book, className, contentContainerClassName }: BookCardProps) {
  return (
    <TouchableOpacity>
      <Card className={cn("w-[9.5rem] py-1.5", className)}>
        <CardContent className={cn("px-3", contentContainerClassName)}>
          <Text className="text-lg pt-2 w-full h-16" numberOfLines={2}>
            {book.metadata.title}
          </Text>
        </CardContent>
      </Card>
    </TouchableOpacity>
  );
}
