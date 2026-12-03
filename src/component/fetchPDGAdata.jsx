export async function getData_pdga(pdga_number) {

  console.log("getData_AAA_pdga_Number", pdga_number);

  try {
    console.log("getData_BEFORE_FETCH");

    const response = await fetch(
      `/api/pdga?last_name=${encodeURIComponent(pdga_number)}`
    );

    console.log("getData_B_pdga", response.status);
    console.log("Content-Type:", response.headers.get("content-type"));

   const data = await response.json();

   console.log("DATA:", data);
console.log("STATUS:", data.status);
console.log("PLAYERS:", data.players);

return data.players.map(player => ({
  first_name: player.first_name,
  last_name: player.last_name,
  pdga_number: player.pdga_number,
  classification: player.classification,
  state_prov: player.state_prov,
  country: player.country,
  rating: player.rating
}));



  } catch (error) {
    console.error("getData_ERROR", error);
    throw error;
  }
}