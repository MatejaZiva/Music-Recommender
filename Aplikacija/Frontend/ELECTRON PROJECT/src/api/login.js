export const loginUser = async (data) =>
{
    const response = await fetch(
        "https://192.168.1.30:3000/user/login",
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