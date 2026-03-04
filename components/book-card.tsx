import { Card } from "@/components/ui/card";
import { Text } from "@/components/ui/text";
import { View } from "react-native";

interface BookCardProps {
  title?: string;
  author?: string;
  id: string;
}

export function BookCard({ title, author, id }: BookCardProps) {
  return (
    <Card className="w-40 h-56 justify-between p-3">
      <View className="flex-1 justify-center">
        <Text className="font-semibold text-sm" numberOfLines={2}>
          {title || "Unknown"}
        </Text>
        {author && (
          <Text
            className="text-xs text-muted-foreground mt-2"
            numberOfLines={2}
          >
            {author}
          </Text>
        )}
      </View>
    </Card>
  );
}
