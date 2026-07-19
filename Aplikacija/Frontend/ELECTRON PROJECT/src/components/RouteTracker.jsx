import { useEffect } from "react";
import { useLocation } from "react-router-dom";
import useStore from "../store/store";

export default function RouteTracker() {
    const location = useLocation();

    const currentRoute = useStore((state) => state.currentRoute);
    const setCurrentRoute = useStore((state) => state.setCurrentRoute);
    const setPreviousRoute = useStore((state) => state.setPreviousRooute);

    useEffect(() => {
        setPreviousRoute(currentRoute);
        setCurrentRoute(location.pathname);
    }, [location.pathname]);

    return null;
}