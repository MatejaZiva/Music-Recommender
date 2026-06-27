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
        console.log("RESPONSE RECEIVED");
        
        const json = await response.json();
        console.log(json, "response");
        
        console.log("LOGIN DONE cookie:", document.cookie);
    return {
        status: response.status,
        data: json
    };
};