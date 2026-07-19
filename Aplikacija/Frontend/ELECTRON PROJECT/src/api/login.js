export const loginUser = async (data) =>
{
    const response = await fetch(
        "https://groove-wired-ensnare.ngrok-free.dev/user/login",
        {
            method: "PUT",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify(data),
            credentials: "include"
        }
    );
        
        const json = await response.json();
        
    return {
        status: response.status,
        data: json
    };
};