import { useEffect, useRef, useState } from "react";

useEffect
export default function UniversalMenu({
    open,
    onClose,
    items
}) {
    const ref = useRef(null);

    useEffect(() => {
    if (!open) return;

    const handleClick = () => {
        onClose();
    };

    document.addEventListener("click", handleClick);

    return () =>
        document.removeEventListener("click", handleClick);
}, [open]);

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