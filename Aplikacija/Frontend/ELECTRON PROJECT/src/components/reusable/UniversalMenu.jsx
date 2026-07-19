import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";

export default function UniversalMenu({ open, onClose, items }) {
    const menuRef = useRef(null);
    const anchorRef = useRef(null);
    const [coords, setCoords] = useState({ top: -9999, left: -9999 });

    useEffect(() => {
        if (open && anchorRef.current) {
            const rect = anchorRef.current.parentElement.getBoundingClientRect(); 
            
            let leftPos = rect.left;
            if (rect.left + 240 > window.innerWidth) {
                leftPos = window.innerWidth - 260; 
            }

            setCoords({
                top: rect.bottom + 8, 
                left: leftPos
            });
        }
    }, [open]);

    useEffect(() => {
        if (!open) return;
        const handleClickOutside = (event) => {
            if (menuRef.current && !menuRef.current.contains(event.target)) {
                onClose();
            }
        };
        document.addEventListener("mousedown", handleClickOutside);
        return () => document.removeEventListener("mousedown", handleClickOutside);
    }, [open, onClose]);

    if (!open) return null;

    return (
        <>
            <span ref={anchorRef} style={{ display: "none", position: "absolute" }}></span>
            
            {createPortal(
                <div 
                    className="universal-menu glass" 
                    ref={menuRef}
                    style={{
                        position: "fixed", 
                        top: coords.top,
                        left: coords.left,
                        margin: 0
                    }}
                >
                    {items.map((item, index) => (
                        <button
                            key={index}
                            className={
                                item.danger
                                    ? "menu-item danger glass-button"
                                    : "menu-item glass-button"
                            }
                            onClick={(e) => {
                                e.stopPropagation();
                                if (item.onClick) item.onClick();
                                onClose();
                            }}
                        >
                            {item.icon && <span className="menu-icon">{item.icon}</span>}
                            <span className="menu-label">{item.label}</span>
                        </button>
                    ))}
                </div>,
                document.body
            )}
        </>
    );
}