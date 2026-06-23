
export const logoutUser = async () => {
    console.log("SENDING LOGOUT");
    const response = await fetch("https://192.168.1.30:3000/refresh/logout", {
        method: "POST",
        credentials: "include",
    });

    return response.status;
};