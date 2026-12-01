import getWineOIDfunc from "./getWineOIDfunc";
import getMajorWineOIDs from "./getMajorWineOIDs";
import { getOid72_From72Key, getOid53_From53Key } from "./getGroupPicks";
import getDefaultNotes from "./getDefaultNotes";
import { extractNumbers } from "./switchFunctions";

async function loadDefaultNotes(dataLibrary) {
  const [defaultWhiteNotes, defaultRedNotes] = await Promise.all([
    getDefaultNotes("white", dataLibrary),
    getDefaultNotes("red", dataLibrary),
  ]);
  return { defaultWhiteNotes, defaultRedNotes };
}

function getJulianDate(date) {
  const override = localStorage.getItem("dateOverride");
  if (override && override != "0") {
    return override; // use override value (already stored in YYDDD or similar format)
  }

  const startOfYear = new Date(date.getFullYear(), 0, 1);
  const diff = date - startOfYear;
  const dayOfYear = Math.floor(diff / (1000 * 60 * 60 * 24)) + 1;
  return dayOfYear;
}

function getMajorURLIndexFromJulian(julianDay, numberOfFiles) {
  const lastTwoDigits = julianDay % 100;
  const groupNumber = Math.floor((lastTwoDigits - 1) / 2);
  return ((groupNumber % numberOfFiles) + numberOfFiles) % numberOfFiles;
}

async function getTargetNotes6(
  wineData,
  redOrWhite,
  dataLibrary,
  todayWineMessageData,
  appIn7pick2_1floors,
  appIn7pick2_2floors
) {
  const { defaultWhiteNotes, defaultRedNotes } = await loadDefaultNotes(
    dataLibrary
  );
  const keyDate = getJulianDate(new Date());
  const defaultNoteIndex = keyDate % 10;
  const oid72Julian = Number(keyDate) + (new Date().getFullYear() % 10) * 10;
  const redMajorURLIndex = getMajorURLIndexFromJulian(keyDate, 10);
  const whiteMajorURLIndex = getMajorURLIndexFromJulian(keyDate, 11);

  console.log(
    "keyDate: " +
      keyDate +
      " redMajorURLIndex: " +
      redMajorURLIndex +
      " whiteMajorURLIndex: " +
      whiteMajorURLIndex
  );
  const redWineMajorURL =
    "https://raw.githubusercontent.com/paulember/paulember.github.io/refs/heads/main/src/data/" +
    dataLibrary +
    "/redWineMajor" +
    redMajorURLIndex +
    ".json";
  const whiteWineMajorURL =
    "https://raw.githubusercontent.com/paulember/paulember.github.io/refs/heads/main/src/data/" +
    dataLibrary +
    "/whiteWineMajor" +
    whiteMajorURLIndex +
    ".json";

  const overrideVarName = `todayWineMessageData.oRide${redOrWhite}`;
  const overrideValue = globalThis[overrideVarName];

  let wineMajorURLA = whiteWineMajorURL;
  let wineMajorURLB = whiteWineMajorURL;
  let defaultNotes = defaultWhiteNotes;

  let overrideDailyOID = todayWineMessageData?.oRideWHITE ?? null;

  switch (redOrWhite) {
    case "RED":
      wineMajorURLA = redWineMajorURL;
      wineMajorURLB = redWineMajorURL;
      defaultNotes = defaultRedNotes;
      overrideDailyOID = todayWineMessageData?.oRideRED ?? null;
      break;
    case "SPLIT":
      wineMajorURLA = whiteWineMajorURL;
      wineMajorURLB = redWineMajorURL;
      defaultNotes = defaultRedNotes;
      overrideDailyOID = todayWineMessageData?.oRideSPLIT ?? null;
      break;
    default:
      wineMajorURLA = whiteWineMajorURL;
      wineMajorURLB = whiteWineMajorURL;
      defaultNotes = defaultWhiteNotes;
  }

  let oid72in =
    overrideDailyOID ??
    (await getWineOIDfunc(oid72Julian, redOrWhite, dataLibrary));

  const wineA7 = await getMajorWineOIDs(wineMajorURLA);
  const wineB7 = await getMajorWineOIDs(wineMajorURLB);
  const index7A = getOid72_From72Key(
    "1",
    oid72in.slice(0, 2),
    appIn7pick2_1floors
  );
  const index7B = getOid72_From72Key(
    "2",
    oid72in.slice(0, 2),
    appIn7pick2_2floors
  );
  console.log(
    "wineData: " + wineData + "wineB7: " + wineB7 + "index7B: " + index7B
  );
  const targetABCindex = getOid53_From53Key(oid72in.charAt(2));
  const targetDEFindex = getOid53_From53Key(oid72in.charAt(3));
  const ATarget_Notes = wineData[wineA7[index7A]].tastingNote || [];
  const BTarget_Notes = wineData[wineB7[index7B]].tastingNote || [];

  const targetAIndices = targetABCindex.split("").slice(0, 3);
  const targetBIndices = targetDEFindex.split("").slice(0, 3);
  const targetANotes = targetAIndices.map((i) => ATarget_Notes[Number(i)]);
  const targetBNotes = targetBIndices.map((i) => BTarget_Notes[Number(i)]);

  const tempCombinedNotes = [...targetANotes, ...targetBNotes].filter(Boolean);
  let uniqueCombinedNotes = [...new Set(tempCombinedNotes)];

  for (
    let i = defaultNoteIndex;
    i < defaultNotes.length && uniqueCombinedNotes.length < 6;
    i++
  ) {
    const note = defaultNotes[i];
    if (!uniqueCombinedNotes.includes(note)) {
      uniqueCombinedNotes.push(note);
    }
  }

  const combinedNotes = uniqueCombinedNotes.sort((a, b) => a.localeCompare(b));
  return [
    combinedNotes[0],
    combinedNotes[1],
    combinedNotes[2],
    combinedNotes[3],
    combinedNotes[4],
    combinedNotes[5],
  ];
}

function getTargetClass(classData, targetNotes, targetMatches) {
  // ✅ guard clause for invalid inputs
  if (
    !Array.isArray(classData) ||
    classData.length === 0 ||
    !Array.isArray(targetNotes) ||
    targetNotes.length === 0 ||
    !Array.isArray(targetMatches) ||
    targetMatches.length === 0
  ) {
    return 0;
  }

  const classMatch = new Array(classData.length).fill(0);

  // Pre-convert tastingNote arrays to Sets for faster lookup
  const noteSets = classData.map((cd) => new Set(cd.tastingNote));

  // Count matches
  targetNotes.forEach((note, i) => {
    if (targetMatches[i] !== "td-vennMatch") {
      noteSets.forEach((set, j) => {
        if (set.has(note)) {
          classMatch[j]++;
        }
      });
    }
  });

  // Find index of maximum match
  let largestIndex = 0;
  let matchHi = classMatch[0];

  for (let k = 1; k < classMatch.length; k++) {
    if (classMatch[k] > matchHi) {
      matchHi = classMatch[k];
      largestIndex = k;
    }
  }

  return classData[largestIndex].style;
}

function getBeforeAfterCounts(
  classData,
  targetNotes,
  targetMatches,
  inputSelection
) {
  if (
    !Array.isArray(classData) ||
    classData.length === 0 ||
    !Array.isArray(targetNotes) ||
    targetNotes.length === 0 ||
    !Array.isArray(targetMatches) ||
    targetMatches.length === 0
  ) {
    return 0;
  }

  const classMatch = new Array(classData.length).fill(0);

  const noteSets = classData.map((cd) => new Set(cd.tastingNote));

  targetNotes.forEach((note, i) => {
    if (targetMatches[i] !== "td-vennMatch") {
      noteSets.forEach((set, j) => {
        if (set.has(note)) {
          classMatch[j]++;
        }
      });
    }
  });

  let beforeCount = 0;
  let afterCount = 0;

  for (let k = 1; k < classMatch.length; k++) {
    const styleNum = extractNumbers(classData[k].style);
    if (classMatch[k] > 0) {
      if (inputSelection < styleNum) {
        afterCount += classMatch[k];
      } else if (inputSelection > styleNum) {
        beforeCount += classMatch[k];
      }
    }
  }

  return [beforeCount, afterCount];
}

export { getTargetNotes6, getJulianDate, getTargetClass, getBeforeAfterCounts };
