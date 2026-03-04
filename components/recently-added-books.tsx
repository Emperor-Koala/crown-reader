import { Text } from "@/components/ui/text";
import { fetch, useApiInfiniteQuery } from "@/lib/api";
import { Book } from "@/lib/types/book";
import { paginatedResponse } from "@/lib/types/paginatedResponse";
import { ScrollView, View } from "react-native";
import { BookCard } from "./book-card";

const PaginatedBookList = paginatedResponse(Book);

export function RecentlyAddedBooks() {
  const { data, isLoading, error } = useApiInfiniteQuery({
    queryKey: ["books", "latest"],
    queryFn: async ({ pageParam }) => {
      const response = await fetch(
        `/api/v1/books/list?page=${pageParam}&sort=createdDate,desc`,
        {
          method: "POST",
          body: JSON.stringify({}),
        },
      );
      if (!response.ok) {
        console.log(response);
        throw new Error("Failed to fetch books");
      }
      const json = await response.json();
      return PaginatedBookList.parse(json);
    },
    getNextPageParam: (lastPage) => {
      return lastPage.last ? undefined : lastPage.number + 1;
    },
    initialPageParam: 0,
  });

  if (isLoading) {
    return (
      <View className="mb-6">
        <Text className="font-semibold text-base mb-3">
          Recently Added Books
        </Text>
        <Text className="text-muted-foreground">Loading...</Text>
      </View>
    );
  }

  if (error || !data?.pages || data.pages.length === 0) {
    return null;
  }

  const allBooks = data.pages.flatMap((page) => page.content);

  if (allBooks.length === 0) {
    return null;
  }

  return (
    <View className="mb-6">
      <Text className="font-semibold text-base mb-3">Recently Added Books</Text>
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={{ gap: 12, paddingHorizontal: 2 }}
      >
        {allBooks.map((book) => (
          <BookCard
            key={book.id}
            id={book.id}
            title={book.metadata.title}
            author={book.metadata.authors[0]?.name}
          />
        ))}
      </ScrollView>
    </View>
  );
}
