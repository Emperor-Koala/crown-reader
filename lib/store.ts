import AsyncStorage from "@react-native-async-storage/async-storage";
import { create } from 'zustand';
import { createJSONStorage, persist } from "zustand/middleware";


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
    }
  )
);
