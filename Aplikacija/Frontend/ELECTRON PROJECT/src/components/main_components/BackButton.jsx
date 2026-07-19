import { useNavigate } from "react-router-dom";
import { ArrowLeft } from "lucide-react";
import useStore from "../../store/store";

export default function BackButton() {
    const navigate = useNavigate();
    const previousRoute = useStore((state) => state.previousRoute);

    const canGoBack =
        window.history.length > 1 &&
        previousRoute !== "/";

    return (
        <button
            disabled={!canGoBack}
            className="glass-button back-button"
            onClick={() => navigate(-1)}
        >
            <ArrowLeft />
        </button>
    );
}