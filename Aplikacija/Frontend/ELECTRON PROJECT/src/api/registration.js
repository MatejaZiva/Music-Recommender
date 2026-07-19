export const registerUser = async (data) => {
  try {
    const response = await fetch(`https://groove-wired-ensnare.ngrok-free.dev/user/create`, {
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