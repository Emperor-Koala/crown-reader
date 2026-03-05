import { Link } from "expo-router";
import { Button } from "./ui/button";
import { Icon } from "./ui/icon";
import { ListIcon } from "lucide-react-native";

export default function ServerSelectorButton() {
    return (
        <Link href="/server-selector" asChild>
            <Button variant="ghost" size="icon">
                <Icon as={ListIcon} className="size-6" />
            </Button>
        </Link>
    );
}