export async function getData_pdga(pdga_number) {
    console.log("getData_AAA");

  try {
    const response = await fetch(
      `https://api.pdga.com/services/json/players?last_name={pdga_number}`
    
  

    );
console.log("getData_B");
    if (!response.ok) {
      console.log("getData_C");
      throw new Error(`API request failed: ${response.status}`);
      
    }
console.log("getData_D");
   const text = await response.text();
   console.log("Response:", text);
console.log("Response END");

    return data;

  } catch (error) {
    console.error("PDGA request failed:", error);
    throw error;
  }
}