import { Card } from "@/components/ui/card";
import { Text } from "@/components/ui/text";
import { View } from "react-native";

interface SeriesCardProps {
  title?: string;
  bookCount?: number;
  id: string;
}

export function SeriesCard({ title, bookCount, id }: SeriesCardProps) {
  return (
    <Card className="w-40 h-56 justify-between p-3">
      <View className="flex-1 justify-center">
        <Text className="font-semibold text-sm" numberOfLines={2}>
          {title || "Unknown"}
        </Text>
        {bookCount !== undefined && (
          <Text className="text-xs text-muted-foreground mt-2">
            {bookCount} books
          </Text>
        )}
      </View>
    </Card>
  );
}
