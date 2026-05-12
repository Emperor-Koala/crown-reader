import { useColorScheme } from "nativewind";
import { Button } from "./ui/button";
import { Icon } from "./ui/icon";
import { MoonIcon, SunIcon } from "lucide-react-native";

export default function ThemeToggleButton() {
    const { colorScheme, toggleColorScheme } = useColorScheme();
    return (
      <Button onPressOut={toggleColorScheme} variant="ghost" size="icon">
        <Icon as={colorScheme === 'light' ? SunIcon : MoonIcon} className="size-6" />
      </Button>
    );
}