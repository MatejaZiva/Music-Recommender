export const registerUser = async (data) => {
  try {
    const response = await fetch(`https://192.168.1.30:3000/user/create`, {
      method: 'POST',
      credentials: "include",
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify(data)
    });

    return response.status;

  } catch (error) {
    console.error("Ignorišem mrežnu grešku i vraćam 500:", error);
    return 500; 
  }
};