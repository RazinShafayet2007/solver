import { useMemo } from "react";

export const useOS = () => {
    const isMac = useMemo(() => {
        if (typeof window === "undefined") return false;
        return /Mac|iPad/.test(navigator.platform);
    }, []);

    return { isMac };
};