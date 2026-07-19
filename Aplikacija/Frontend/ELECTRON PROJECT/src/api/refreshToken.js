export const refreshToken = async (token) => {
    const response = await fetch(
        "https://groove-wired-ensnare.ngrok-free.dev/refresh/create",
        {
            method: "POST",
            credentials: "include",
            headers: {
                "ngrok-skip-browser-warning": "true",
                "Content-Type": "application/json"
            }
       
        }
        );
    
        if (!response.ok)
            throw new Error("refresh failed");
    
    
    return response.json();
    
}