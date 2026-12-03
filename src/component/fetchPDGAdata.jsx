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

    console.log("getData_C", data);

    return data;

  } catch (error) {
    console.error("getData_ERROR", error);
    throw error;
  }
}