function getKeySwitchValue(inValue, keyFloors) {
  for (let [floor, returnValue] of keyFloors) {
    if (inValue >= floor) {
      return returnValue;
    }
  }
  return "none";
}

function extractNumbers(input) {
  if (typeof input === "number") return input;
  if (typeof input !== "string") return 0;
  const digits = input.replace(/\D/g, "");
  return digits.length > 0 ? Number(digits) : 0;
}

export { getKeySwitchValue, extractNumbers };
