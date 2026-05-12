import AsyncStorage from "@react-native-async-storage/async-storage";
import { create } from 'zustand';
import { createJSONStorage, persist } from "zustand/middleware";
import { Locator, Preferences as ReaderPreferences } from "react-native-readium";
import crypto from 'expo-crypto';

export interface Server {
  name: string;
  baseUrl: string;
  email: string;
  password: string;
}

export interface ServerStore {
  availableServers: Record<string, Server>;
  selectedServer: string | null;
  addServer: (key: string, server: Server) => void;
  removeServer: (key: string) => void;
  editServer: (key: string, server: Server) => void;
  selectServer: (key: string | null) => void;
}

export const useServerStore = create<ServerStore>()(
  persist(
    (set) => ({
      availableServers: {},
      selectedServer: null as string | null,

      addServer: (key, server) =>
        set((state) => ({
          availableServers: {
              ...state.availableServers,
              [key]: server,
          },
        })),

      removeServer: (key) =>
        set((state) => {
          const { [key]: _removed, ...rest } = state.availableServers;
          return {
              availableServers: rest,
              selectedServer: state.selectedServer === key ? null : state.selectedServer,
          };
        }),

      editServer: (key, server) =>
        set((state) => ({
          availableServers: {
              ...state.availableServers,
              [key]: server,
          },
        })),

      selectServer: (key) =>
        set(() => ({
          selectedServer: key,
        })),
    }),
    {
      name: "server-list-storage",
      storage: createJSONStorage(() => AsyncStorage)
    },
  ),
);

interface ReaderSettingsStore {
  preferences: ReaderPreferences;
  setTheme: (theme: ReaderPreferences['theme']) => void;
  setFontFamily: (fontFamily: ReaderPreferences['fontFamily']) => void;
  setFontSize: (fontSize: ReaderPreferences['fontSize']) => void;
  setLineHeight: (lineHeight: ReaderPreferences['lineHeight']) => void;
  setPageMargins: (pageMargins: ReaderPreferences['pageMargins']) => void;
  setParagraphSpacing: (paragraphSpacing: ReaderPreferences['paragraphSpacing']) => void;
  setScroll: (scroll: boolean) => void;
}

export const useReaderSettings = create<ReaderSettingsStore>()(
  persist(
    (set) => ({
      preferences: {
        theme: 'light',
        fontFamily: 'sans-serif',
        fontSize: 12,
        lineHeight: 1.495,
        pageMargins: 1,
        paragraphSpacing: 1,
        scroll: false,
      },
      setTheme: (theme) =>
        set(({ preferences }) => ({
          preferences: { ...preferences, theme },
        })),
      setFontFamily: (fontFamily) =>
        set(({ preferences }) => ({
          preferences: { ...preferences, fontFamily },
        })),
      setFontSize: (fontSize) =>
        set(({ preferences }) => ({
          preferences: { ...preferences, fontSize },
        })),
      setLineHeight: (lineHeight) =>
        set(({ preferences }) => ({
          preferences: { ...preferences, lineHeight },
        })),
      setPageMargins: (pageMargins) =>
        set(({ preferences }) => ({
          preferences: { ...preferences, pageMargins },
        })),
      setParagraphSpacing: (paragraphSpacing) =>
        set(({ preferences }) => ({
          preferences: { ...preferences, paragraphSpacing },
        })),
      setScroll: (scroll) =>
        set(({ preferences }) => ({
          preferences: { ...preferences, scroll }
        })),
    }),
    {
      name: 'reader-settings-storage',
      storage: createJSONStorage(() => AsyncStorage),
    },
  ),
);

interface BookProgressStore {
  books: Record<string, Locator>;
  setProgress: (id: string, locator: Locator) => void;
}

export const useBookProgress = create<BookProgressStore>()(
  persist(
    (set) => ({
      books: {},
      setProgress: (id, locator) => 
        set(({books}) => ({
          books: { ...books, [id]: locator },
        })),
    }),
    {
      name: 'book-progress-store',
      storage: createJSONStorage(() => AsyncStorage),
    },
  ),
);

export interface BookmarksStore {
  books: Record<string, (Locator & { key: string })[] >;
  addBookmark: (id: string, locator: Locator) => void;
  removeBookmark: (id: string, key: string) => void;
}

export const useBookmarks = create<BookmarksStore>()(
  persist(
    (set) => ({
      books: {},
      addBookmark: (id, locator) => {
        const key = crypto.randomUUID();
        set(({books}) => ({
          books: {
            ...books,
            [id]: [
              ...books[id],
              { key, ...locator },
            ],
          },
        }));
      },
      removeBookmark: (id, key) => 
        set(({books}) => ({
          books: {
            ...books,
            [id]: books[id].filter((mark) => mark.key !== key),
          },
        })),
    }),
    {
      name: 'book-bookmarks-store',
      storage: createJSONStorage(() => AsyncStorage),
    }
  ),
);