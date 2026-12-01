export async function getData_pdga(pdga_number) {
  try {
    const response = await fetch(
      `/api/pdga?pdga_number=${pdga_number}`
   
  

    );

    if (!response.ok) {
      throw new Error(`API request failed: ${response.status}`);
    }

    const data = await response.json();

    return data;

  } catch (error) {
    console.error("PDGA request failed:", error);
    throw error;
  }
}
