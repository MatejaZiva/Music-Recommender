
export const logoutUser = async () => {
    const response = await fetch("https://groove-wired-ensnare.ngrok-free.dev/refresh/logout", {
        method: "POST",
        credentials: "include",
    });

    return response.status;
};