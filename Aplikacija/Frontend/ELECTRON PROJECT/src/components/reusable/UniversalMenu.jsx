import { useEffect, useRef } from "react";

export default function UniversalMenu({ open, onClose, items }) {
    const ref = useRef(null);

    useEffect(() => {
        // Ako meni nije otvoren, nemoj dodavati event listener
        if (!open) return;

        const handleClickOutside = (event) => {
            // Ako kliknuti element NIJE unutar našeg menija, zatvori ga
            if (ref.current && !ref.current.contains(event.target)) {
                onClose();
            }
        };

        // Dodajemo listener na ceo dokument
        document.addEventListener("mousedown", handleClickOutside);

        // Cleanup funkcija koja uklanja listener kada se komponenta unmount-uje ili zatvori
        return () => {
            document.removeEventListener("mousedown", handleClickOutside);
        };
    }, [open, onClose]);

    // Ako meni nije otvoren, ne renderujemo ništa
    if (!open) return null;

    return (
        <div className="universal-menu glass" ref={ref}>
            {items.map((item, index) => (
                <button
                    key={index}
                    className={
                        item.danger
                            ? "menu-item danger glass-button"
                            : "menu-item glass-button"
                    }
                    onClick={() => {
                        if (item.onClick) item.onClick();
                        onClose(); // Zatvara meni nakon klika na opciju
                    }}
                >
                    {item.icon && <span className="menu-icon">{item.icon}</span>}
                    <span className="menu-label">{item.label}</span>
                </button>
            ))}
        </div>
    );
}