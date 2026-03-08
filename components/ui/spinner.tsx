import { Loader2Icon, LucideProps } from "lucide-react-native";
import { Icon } from "./icon";
import { cn } from "@/lib/utils";

function Spinner({ className, ...props }: LucideProps) {
    return (
        <Icon 
            as={Loader2Icon} 
            role="status" 
            aria-label="Loading" 
            className={cn("size-4 animate-spin", className)}
            {...props}
        />
    );
}

export { Spinner };