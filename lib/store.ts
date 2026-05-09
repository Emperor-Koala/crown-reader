import AsyncStorage from "@react-native-async-storage/async-storage";
import { create } from 'zustand';
import { createJSONStorage, persist } from "zustand/middleware";
import { Locator, Preferences as ReaderPreferences } from "react-native-readium";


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

      addServer: (key: string, server: Server) =>
        set((state) => ({
          availableServers: {
              ...state.availableServers,
              [key]: server,
          },
        })),

      removeServer: (key: string) =>
        set((state) => {
          const { [key]: _removed, ...rest } = state.availableServers;
          return {
              availableServers: rest,
              selectedServer: state.selectedServer === key ? null : state.selectedServer,
          };
        }),

      editServer: (key: string, server: Server) =>
        set((state) => ({
          availableServers: {
              ...state.availableServers,
              [key]: server,
          },
        })),

      selectServer: (key: string | null) =>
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
  setFontFamily: (theme: ReaderPreferences['fontFamily']) => void;
  setFontSize: (theme: ReaderPreferences['fontSize']) => void;
  setLineHeight: (theme: ReaderPreferences['lineHeight']) => void;
  setPageMargins: (theme: ReaderPreferences['pageMargins']) => void;
  setParagraphSpacing: (theme: ReaderPreferences['paragraphSpacing']) => void;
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
      },
      setTheme: (theme: ReaderPreferences['theme']) =>
        set(({ preferences }) => ({
          preferences: { ...preferences, theme },
        })),
      setFontFamily: (fontFamily: ReaderPreferences['fontFamily']) =>
        set(({ preferences }) => ({
          preferences: { ...preferences, fontFamily },
        })),
      setFontSize: (fontSize: ReaderPreferences['fontSize']) =>
        set(({ preferences }) => ({
          preferences: { ...preferences, fontSize },
        })),
      setLineHeight: (lineHeight: ReaderPreferences['lineHeight']) =>
        set(({ preferences }) => ({
          preferences: { ...preferences, lineHeight },
        })),
      setPageMargins: (pageMargins: ReaderPreferences['pageMargins']) =>
        set(({ preferences }) => ({
          preferences: { ...preferences, pageMargins },
        })),
      setParagraphSpacing: (paragraphSpacing: ReaderPreferences['paragraphSpacing']) =>
        set(({ preferences }) => ({
          preferences: { ...preferences, paragraphSpacing },
        })),
    }),
    {
      name: 'reader-settings-storage',
      storage: createJSONStorage(() => AsyncStorage),
    },
  ),
);

interface BookProgressStore {
  setProgress: (id: string, locator: Locator) => void;
  books: {
    [id: string]: Locator;
  }
}

export const useBookProgress = create<BookProgressStore>()(
  persist(
    (set) => ({
      books: {},
      setProgress: (id: string, locator: Locator) => 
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