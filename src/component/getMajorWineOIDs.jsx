async function getMajorWineOIDs(majorWineURL) {
  try {
    const response = await fetch(majorWineURL);
    if (!response.ok) {
      throw new Error("Failed getMajorWineOIDs fetch data: " + majorWineURL);
    }

    const data = await response.json();

    // Collect all pick_1 values (skip null/undefined)
    const filteredItems = data
      .map((item) => item?.pick_1 ?? null)
      .filter((item) => item !== null);

    console.log("getMajorWineOids worked:", filteredItems);
    return filteredItems;
  } catch (error) {
    console.log("Error getMajorWineOIDs fetch data: " + majorWineURL);
    console.error("Error getMajorWineOIDs url JSON:", error);
  }
}

export default getMajorWineOIDs;
