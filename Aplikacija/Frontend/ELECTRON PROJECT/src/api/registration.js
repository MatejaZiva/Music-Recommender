export const registerUser = async (data) => 
{
const response = await fetch(`https://192.168.1.30:3000/user/create`,
    {
        method: 'POST',
        credentials: "include",
        headers: {
            'Content-Type': 'application/json'
        },
        body: JSON.stringify(data)
    });
    return response.json();
};