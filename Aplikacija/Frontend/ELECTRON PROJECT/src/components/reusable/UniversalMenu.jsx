import { useEffect, useRef } from "react";

export default function UniversalMenu({
    open,
    onClose,
    items
}) {
    const ref = useRef(null);

    useEffect(() => {
    if (!open) return;

    const handleClick = () => {
        setOpen(false);
    };

    document.addEventListener("click", handleClick);

    return () =>
        document.removeEventListener("click", handleClick);
}, [open]);

    if (!open) return null;

    return (
        <div className="universal-menu glass" ref={ref}>
            {items.map((istem, index) => (
               <button
                    key={index}
                    className={
                        item.danger
                            ? "menu-item danger"
                            : "menu-item"
                    }
                    onClick={() => {
                        item.onClick();
                        onClose();
                    }}
                >
                    {item.icon}
                    {item.label}
                </button>
            ))}
        </div>
    );
}