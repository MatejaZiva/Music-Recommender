export const refreshToken = async (token) => {
    const response = await fetch(
        "https://192.168.1.30:3000/refresh/create",
        {
            method: "POST",
            credentials: "include",
        }
        );
    
        if (!response.ok)
            throw new Error("refresh failed");
    
    
    return response.json();
    
}