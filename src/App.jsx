import "./App.css";
import "./styles.css";
import SearchableDropdown from "./searchableDropdown";
import {
  getTargetNotes6,
  getJulianDate,
  getTargetClass,
  getBeforeAfterCounts,
} from "./component/getTargetNotes6";
import {
  getTimeUntilDailyReset,
  getMMMDD,
} from "./component/getTimeUntilDailyReset";

import {
  getData_pdga
} from "./component/fetchPDGAdata";

import Modal from "./Modal";

import { useState, useEffect } from "react";
import getSommCredentials from "./component/getSommCredentials";
import { getKeySwitchValue, extractNumbers } from "./component/switchFunctions";

import divCountdownClock from "./component/divCountdownClock";
import SplashDiv from "./component/splashDiv";
import { DivDailyFeedback, DivTurnHistory } from "./component/divDailyFeedback";

const gameTotal = 3;
import fetchAppProps from "./component/fetchAppProps";
import useFetchWine from "./component/useFetchWine";
import fetchDailyWineMessages from "./component/fetchDailyWineMessages";

export default function App() {
  let currentTime;
  const override = localStorage.getItem("dateOverride");

  const dataLibrary = "carTalkDaily";
  const {
    data: appPropData,
    isLoading: isLoadingAppPropsMsg,
    error: errorAppPropsMsg,
  } = fetchAppProps(dataLibrary);

  const appProp = appPropData?.find((prop) => prop.appPropsKey == 0);
  const appTxt = appProp?.appTxt || "";
  const turn0FerPenalty = appProp?.turn0Fer || 0;
  const appScoreFloors = appProp?.scoreFloors || [];
  const appBaseScoresWin = appProp?.baseScoresWin || [];
  const appBaseScoresLoss = appProp?.baseScoresLoss || [];

  const appIn7pick2_1floors = appProp?.in7pick2_1 || [];
  const appIn7pick2_2floors = appProp?.in7pick2_2 || [];
  const appGameLabel = appProp?.gameLabel || [];
  const appTargetType = appProp?.targetType || [];
  const appPreNotes = appProp?.preNotesInstruction || "";
  const appSelectMsg = appProp?.selectMessage || "";
  const appConfirm = appProp?.confirmMessage || "";
  const appSourceURL = appProp?.sourceURL || "";

  if (override && override !== "0") {
    // If override is in DDD format (e.g., "225" for August 13 in a non-leap year)
    const currentYear = new Date().getFullYear();
    const dayOfYear = parseInt(override, 10);
    currentTime = new Date(currentYear, 0, dayOfYear);
  } else {
    currentTime = new Date();
  }

  const julianDate =
    currentTime.getFullYear() + "_" + getJulianDate(new Date());
  const lastJulianPlayed =
    localStorage.getItem("lastJulianPlayed") ?? "0000_000";

  const todayMMMDD = getMMMDD(currentTime);

  const [timeLeftSS, setTimeLeftSS] = useState(0);
  const [timeLeftMM, setTimeLeftMM] = useState(0);
  const [timeLeftHH, setTimeLeftHH] = useState(0);

  function pad(value) {
    return value.toString().padStart(2, "0");
  }

  let time = getTimeUntilDailyReset();
  const countdown = setInterval(() => {
    time = getTimeUntilDailyReset();
    setTimeLeftSS(pad(time.seconds));
    setTimeLeftMM(pad(time.minutes));
    setTimeLeftHH(pad(time.hours));
  }, 5000);

  const hh = pad(currentTime.getHours());
  const mm = pad(currentTime.getMinutes());
  const ss = pad(currentTime.getSeconds());

  const { wineData, loading, error } = useFetchWine(dataLibrary);

  const {
    data: dailyWineMessageData,
    isLoading: isLoadingDailyWineMsg,
    error: errorDailyWineMsg,
  } = fetchDailyWineMessages(dataLibrary);

  const todayWineMessageData = dailyWineMessageData?.find(
    (msg) => msg.date == todayMMMDD
  );

  const openingMessage = todayWineMessageData?.openingMessage || "";

  const postgameMessage = [
    todayWineMessageData?.whitePostgameMsg || "",
    todayWineMessageData?.redPostgameMsg || "",
    todayWineMessageData?.comboPostgameMsg || "",
  ];

  const [targetNotes, setTargetNotes] = useState(() =>
    Array.from({ length: 3 }, () => new Array(6).fill("nullTargetNote"))
  );

  const [venntdClass, setVenntdClass] = useState([Array(6).fill(null)]);
  const [runVenntdClass, setRunVenntdClass] = useState(false);

  const gameNotesAcquired = venntdClass.filter(
    (cls) => cls === "td-vennMatch"
  ).length;

  const [bottle1Notes, setBottle1Notes] = useState(0);
  const bottle1Bonus = bottle1Notes <= 3 ? bottle1Notes : 4;

  const [selectedStyle, setSelectedStyle] = useState("");
  const [dropStyle, setDropStyle] = useState(null);
  const [isModalOpen, setIsModalOpen] = useState(false);

  const [game, setGame] = useState(null);
  const [LSLastGame, setLSLastGame] = useState(0);
  const [wineScore, setWineScore] = useState(5);
  const [wineScoreLabel, setWineScoreLabel] = useState(null);
  const [dusanBottle, setDusanBottle] = useState(null);
  const [dusanNotes, setDusanNotes] = useState(null);

  const gameLabel =
    game >= 1 && game <= 3 ? `${appGameLabel} ${game}` : ">> START <<";

  const [LSTotalNotes, setLSTotalNotes] = useState(0);
  const [LSTotalScore, setLSTotalScore] = useState(0);
  const [LSBalthazarCount, setLSBalthazarCount] = useState(0);
  const [dailyBalthazar, setDailyBalthazar] = useState(Array(3).fill(0));

  const [LSTastingCount, setLSTastingCount] = useState(0);
  const [resetStats, setResetStats] = useState(0);

  const [LSTotalScoreUpdate, setLSTotalScoreUpdate] = useState(false);

  const LSBaseTastingCount =
    parseInt(localStorage.getItem("baseTastingCount") ?? "0", 10) || 0;
  const LSBaseTotalNotes =
    parseInt(localStorage.getItem("baseTotalNotes") ?? "0", 10) || 0;
  const LSBaseTotalScore =
    parseInt(localStorage.getItem("baseTotalScore") ?? "0", 10) || 0;
  const LSBaseBalthazarCount =
    parseInt(localStorage.getItem("baseBalthazar") ?? "0", 10) || 0;

  const todayTastingCount = LSTastingCount - LSBaseTastingCount;
  const todayTotalNotes = LSTotalNotes - LSBaseTotalNotes;
  const todayTotalScore = LSTotalScore - LSBaseTotalScore;
  const todayBalthazarCount = LSBalthazarCount - LSBaseBalthazarCount;
  const todayAVGScore = (todayTotalScore / todayTastingCount).toFixed(1);

  const [tastingButton, setTastingButton] = useState("sofaSommStart");

  const [gameBottle, setGameBottle] = useState(0);
  const [gameSpills, setGameSpills] = useState(0);

  const [vennKey, setVennKey] = useState([Array(6).fill(null)]);

  const [vennLabel, setVennLabel] = useState([Array(6).fill(null)]);
  const [vennBackIcon, setVennBackIcon] = useState([Array(6).fill(null)]);
  const [wineNotes, setWineNotes] = useState([]);

  const [winetdClass, setWinetdClass] = useState([]);

  const [showHideBottleDiv, setShowHideBottleDiv] = useState("Show ");
  const [divBlockNone, setDivBlockNone] = useState("divDisplayNone");

  const [bottleHistory, setBottleHistory] = useState([]);

  const appendBottleHistory = (selectedStyle) => {
    setBottleHistory((bottleHistory) => [...bottleHistory, selectedStyle]);
  };

  const [selectWineDisabled, setSelectWineDisabled] = useState(true);

  function TextBoxDailyMessage() {
    if (selectWineDisabled && game <= 3 && openingMessage) {
      return <div className="dailyMessage">{openingMessage}</div>;
    }
    return null;
  }

  function WineSelection({ winePropValue }) {
    try {
      const selectedWine =
        wineData.find((wine) => wine.style == winePropValue) || null;

      if (
        !selectedWine ||
        !Array.isArray(selectedWine.tastingNote) ||
        selectedWine.tastingNote.length < 2
      ) {
        throw new Error("Invalid wine data");
      }

      const selectedTargetNumber = extractNumbers(selectedWine.style);

      const [beforeCount, afterCount] = getBeforeAfterCounts(
        wineData,
        vennLabel,
        venntdClass,
        selectedTargetNumber
      );

      const td_beforeClue = "td-beforeClue";
      const td_afterClue = "td-afterClue";

      /*
      Use this Logic for seperated Before After Columns 

      const targetClass = getTargetClass(wineData, vennLabel, venntdClass);
      const targetClassNumber = extractNumbers(targetClass);
      const beforeAfterClue = targetClassNumber - selectedTargetNumber;
      const td_beforeClue = beforeAfterClue < 0 ? "td-beforeClue" : "td-noClue";
      const td_afterClue = beforeAfterClue > 0 ? "td-afterClue" : "td-noClue";
      */

      return (
        <>
          <table>
            <tr>
              <td class={td_beforeClue}>before: {beforeCount} </td>
              <td class="td-wineStyle" id="tdWineStyle">
                <b> {selectedWine.style} </b>
              </td>
              <td class={td_afterClue}>after {afterCount}</td>
            </tr>
          </table>
          <table>
            {Array.from({
              length: Math.ceil(selectedWine.tastingNote.length / 3),
            }).map((_, rowIndex) => (
              <tr key={rowIndex}>
                {selectedWine.tastingNote
                  .slice(rowIndex * 3, rowIndex * 3 + 3)
                  .map((note, colIndex) => {
                    const classIndex = rowIndex * 3 + colIndex;
                    return (
                      <td key={colIndex} className={winetdClass[classIndex]}>
                        {note}
                      </td>
                    );
                  })}
              </tr>
            ))}
          </table>
        </>
      );
    } catch (error) {
      console.error("No Wine Selected:", error);

      return <TextBoxDailyMessage />;
    }
  }

  function BuildSelectionRow(val) {
    if (game != null) {
      setSelectWineDisabled(false);
    }
    setSelectedStyle(null);
    setDropStyle(val);
  }

  function handleClickNext() {
    if (julianDate == lastJulianPlayed) {
      if (isModalOpen) {
        alertCountDown();
      } else {
        openModal();
      }
    } else {
      setLSLastGame(parseInt(localStorage.getItem("LastGame") ?? "0", 10) || 0);
      setGame(parseInt(localStorage.getItem("LastGame") ?? "0", 10) || 0);
      setGame((prevGame) => (prevGame % gameTotal) + 1);

      setLSTastingCount(localStorage.getItem("TastingCount"));
      setLSBalthazarCount(localStorage.getItem("BalthazarCount"));
      setLSTotalScore(localStorage.getItem("TotalScore"));
      setLSTotalNotes(localStorage.getItem("TotalNotes"));
      setIsModalOpen(false);
    }
  }

  function handleClickHelp() {
    let helpText = "Welcome to ";
    helpText += appTxt;
    helpText += "! \n \n";
    helpText += appTxt;
    helpText += " is a game to test your knowldege of Vehicle Issues. \n \n";
    helpText += "-Begin your game by clicking the START button. \n";
    helpText += "-Each '";
    helpText += appGameLabel;
    helpText += "' consists of SIX ";
    helpText += appTargetType;
    helpText += " displayed at the top of the screen. \n \n";
    helpText += "-Guess these ";
    helpText += appTargetType;
    helpText +=
      " by SELECTING and CONFIRMING a DIAGNOSIS from the dropdown. ";
    helpText += appTargetType;
    helpText += " from the Selected DIAGNOSIS will switch to GREEN. \n \n";
    helpText +=
      "-Your goal is to DIAGNOSE all 6 ISSUES in as few FIXES as possible. \n";
      helpText += "-You have up to 6 Fixes for each Vehicle.\n \n";
      helpText += "-Three New Puzzles Publishded Daily!\n \n";
    helpText += "Happy ";
    helpText += appTxt;
    helpText += "!!!\n \n";
    helpText += "Sources: \n";
    helpText += appSourceURL;
    helpText += "\n";
    helpText += "tenor.com\n \n";

    alert(helpText);
  }

  function alertCountDown() {
    let countDownText = "Today's Sceening is completed\n \n";
    countDownText += "Next Screening \n \n";
    countDownText += `${timeLeftHH} : ${timeLeftMM} : ${timeLeftSS}`;
    countDownText += " \n \n";
    countDownText += "Today's Stats: \n";
    countDownText += "  Oscars: " + todayTotalNotes;
    countDownText += " \n";
    countDownText += "  Sweeps: " + todayBalthazarCount;

    countDownText += " \n";
    countDownText += "  Rating: " + todayAVGScore;
    alert(countDownText);
  }

  useEffect(() => {
    if (game !== null) {
      let newVennKey = [
        [targetNotes[game - 1][0]],
        [targetNotes[game - 1][1]],
        [targetNotes[game - 1][2]],
        [targetNotes[game - 1][3]],
        [targetNotes[game - 1][4]],
        [targetNotes[game - 1][5]],
      ];
      setVennKey(newVennKey);

      const tempArray = [];
      for (let i = 0; i < 6; i++) {
        tempArray[i] = "td-vennMiss";
      }

      setVenntdClass([
        tempArray[0],
        tempArray[1],
        tempArray[2],
        tempArray[3],
        tempArray[4],
        tempArray[5],
      ]);

      setSelectWineDisabled(true);
      setSelectedStyle(appSelectMsg);
      setDropStyle(appSelectMsg);
      setWineScore(5);
      setGameBottle(0);
      setGameSpills(0);
      setBottle1Notes(0);

      setLSTotalNotes(localStorage.getItem("TotalNotes") || 0);
      setLSTotalScore(localStorage.getItem("TotalScore") || 0);
      setLSBalthazarCount(localStorage.getItem("BalthazarCount") || 0);
      setLSTastingCount(localStorage.getItem("TastingCount") || 0);

      if (game == 1) {
        localStorage.setItem("baseTastingCount", LSTastingCount);
        localStorage.setItem("baseTotalNotes", LSTotalNotes);
        localStorage.setItem("baseTotalScore", LSTotalScore);
        localStorage.setItem("baseBalthazar", LSBalthazarCount);
      }

      setWineScoreLabel(null);
      setDusanBottle(null);
      setBottleHistory([]);
      setWineNotes([]);
      setShowHideBottleDiv("Show ");
      setDivBlockNone("divDisplayNone");
      setTastingButton("sofaSommTitle");
    }
  }, [game]);

  useEffect(() => {
    parseInt(localStorage.getItem("baseTastingCount") ?? "0", 10) || 0;
    setLSTastingCount(
      parseInt(localStorage.getItem("TastingCount") ?? "0", 10) || 0
    );
    setLSBalthazarCount(
      parseInt(localStorage.getItem("BalthazarCount") ?? "0", 10) || 0
    );
    setLSTotalScore(
      parseInt(localStorage.getItem("TotalScore") ?? "0", 10) || 0
    );
    setLSTotalNotes(
      parseInt(localStorage.getItem("TotalNotes") ?? "0", 10) || 0
    );
  }, []);

  useEffect(() => {
    if (vennKey[0] === undefined) {
      vennKey[0] = null;
    }
    if (vennKey[1] === undefined) {
      vennKey[1] = null;
    }
    if (vennKey[2] === undefined) {
      vennKey[2] = null;
    }
    if (vennKey[0] !== null && vennKey[1] !== null && vennKey[2] !== null) {
      const wineDataLength = wineData.length;
      const dusanArray = new Array(wineDataLength).fill(0);

      for (let i = 0; i <= 5; i++) {
        for (let j = 0; j < wineDataLength; j++) {
          const tastingNoteLength = wineData[j].tastingNote.length;
          for (let jNote = 0; jNote < tastingNoteLength; jNote++)
            if (wineData[j].tastingNote[jNote] == vennKey[i]) {
              dusanArray[j]++;
            }
        }

        let largestNumber = dusanArray[0];
        let largestIndex = 0;
        for (let k = 1; k < dusanArray.length; k++) {
          if (dusanArray[k] > largestNumber) {
            largestNumber = dusanArray[k];
            largestIndex = k;
          }
        }

        setDusanBottle(wineData[largestIndex].style);

        setDusanNotes(
          `(${largestNumber}) - ${wineData[largestIndex].tastingNote.join(
            ", "
          )}`
        );
      }
      setVennLabel(vennKey.flat());
    }
  }, [vennKey]);

  useEffect(() => {
    if (selectedStyle !== null) {
      const selectedWine =
        wineData.find((wine) => wine.style === selectedStyle) || null;

      if (selectedWine !== null) {
        appendBottleHistory(selectedStyle);

        // ensure tastingNote is always an array
        const tastingNotes = Array.isArray(selectedWine.tastingNote)
          ? selectedWine.tastingNote
          : selectedWine.tastingNote
          ? [selectedWine.tastingNote]
          : [];

        setWineNotes(tastingNotes); // replace with all notes
        setGameBottle((prev) => prev + 1); // safe increment
      }
    }
  }, [selectedStyle]);

  useEffect(() => {
    if (wineScore > 10) {
      const tempWineScoreLabel = getKeySwitchValue(wineScore, appScoreFloors);
      setWineScoreLabel(tempWineScoreLabel);
      const calcTotalScore = parseInt(LSTotalScore) + parseInt(wineScore);
      setLSTotalScore(calcTotalScore);
      if (calcTotalScore > 0) {
        setLSTotalScoreUpdate(true);
      }
    }
  }, [wineScore]);

  useEffect(() => {
    if (LSTotalScoreUpdate) {
      if (LSTotalScore > 10) {
        localStorage.setItem("TotalScore", LSTotalScore);
      }
      setLSTotalScoreUpdate(false);
    }
  }, [LSTotalScoreUpdate]);

  useEffect(() => {
    if (isModalOpen) {
      localStorage.setItem("TotalNotes", LSTotalNotes);
      localStorage.setItem("BalthazarCount", LSBalthazarCount);
      localStorage.setItem("TastingCount", LSTastingCount);
    }
  }, [isModalOpen]);

  const openModal = () => {
    if (!isModalOpen) {
      setResetStats((prevCount) => parseInt(prevCount) + parseInt(1));
      setLSTotalNotes(parseInt(LSTotalNotes) + parseInt(gameNotesAcquired));
      if (game > 0) {
        setLSTastingCount(parseInt(LSTastingCount) + parseInt(1));
      }
      localStorage.setItem("LastGame", game);
      if (game >= 3) {
        localStorage.setItem("lastJulianPlayed", julianDate);
      }
      setIsModalOpen(true);
    }
  };

  const closeModal = () => {
    localStorage.setItem("TastingCount", LSTastingCount);

    handleClickNext();
  };

  useEffect(() => {
    if (gameBottle > 5) {
      setRunVenntdClass((prev) => !prev);
    }
  }, [gameBottle]);

  useEffect(() => {
    if (gameNotesAcquired > 5) {
      const baseScore = getKeySwitchValue(gameBottle, appBaseScoresWin);
      setWineScore(baseScore + bottle1Bonus - turn0FerPenalty * 3);
      setLSBalthazarCount(parseInt(LSBalthazarCount) + parseInt(1));

      const updatedArray = [...dailyBalthazar];
      updatedArray[game - 1] = 1;
      setDailyBalthazar(updatedArray);

      if (!isModalOpen) {
        openModal();
      }
    } else {
      if (gameBottle > 5) {
        const baseScore = getKeySwitchValue(
          gameNotesAcquired,
          appBaseScoresLoss
        );
        setWineScore(baseScore + bottle1Bonus - gameSpills * turn0FerPenalty);

        if (!isModalOpen) {
          openModal();
        }
      }
    }
  }, [venntdClass, runVenntdClass]);

  useEffect(() => {
    const temptdWineArray = [];
    for (let i = 0; i < 5; i++) {
      temptdWineArray[i] = "td-wineMiss";
    }
    setWinetdClass([
      temptdWineArray[0],
      temptdWineArray[1],
      temptdWineArray[2],
      temptdWineArray[3],
      temptdWineArray[4],
      temptdWineArray[5],
    ]);
    console.log(
      "matchingElements_vennLabel: " + vennLabel[0],
      vennLabel[1],
      vennLabel[2],
      vennLabel[3]
    );
    console.log(
      "matchingElements_wineNotes " + wineNotes[0],
      wineNotes[1],
      wineNotes[2],
      wineNotes[3]
    );
    const matchingElements = vennLabel.filter((value) =>
      wineNotes.includes(value)
    );

    let matchLength = matchingElements.length;
    const tempArray = Array.from(venntdClass);

    if (matchLength < 1) {
      setGameSpills(gameSpills + 1);
    }

    if (gameBottle == 1) {
      setBottle1Notes(matchLength);
    }

    for (let i = 0; i < matchLength; i++) {
      console.log("chg=wineNotes-vennLabel: " + vennLabel);
      console.log("wineNotes: " + wineNotes);
      for (let j = 0; j < 6; j++) {
        if (vennLabel[j] == matchingElements[i]) {
          tempArray[j] = "td-vennMatch";
        }
      }
      for (let k = 0; k < 6; k++) {
        if (wineNotes[k] == matchingElements[i]) {
          temptdWineArray[k] = "td-wineMatch";
        }
      }
    }

    setVenntdClass([
      tempArray[0],
      tempArray[1],
      tempArray[2],
      tempArray[3],
      tempArray[4],
      tempArray[5],
    ]);

    setWinetdClass([
      temptdWineArray[0],
      temptdWineArray[1],
      temptdWineArray[2],
      temptdWineArray[3],
      temptdWineArray[4],
      temptdWineArray[5],
    ]);
  }, [wineNotes]);

  function SelectButton({ value, onSelectWineClick }) {
    return (
      <button
        class="openBottleButton"
        disabled={selectWineDisabled}
        onClick={onSelectWineClick}
      >
        {value}
      </button>
    );
  }

  function handleWineSelection({ dropStyle }) {
    setSelectedStyle(dropStyle);
    setSelectWineDisabled(true);
  }

  function toggleBottleDiv() {
    if (divBlockNone != "divDisplayNone") {
      setShowHideBottleDiv("Show ");
      setDivBlockNone("divDisplayNone");
    } else {
      setShowHideBottleDiv("Hide ");
      setDivBlockNone("divDisplayBlock");
    }
  }

  return (
    <div className="App">
      <div>
        <p>
          <h2 class="sofaSommTitle ">
            {" "}
            <b>
              {" "}
              <i> {appTxt} </i>
              &emsp;&emsp;
            </b>
            <button class={tastingButton} onClick={handleClickNext}>
              {" "}
              {gameLabel}
            </button>
            &emsp;
            <button class="sofaSommHelp" onClick={handleClickHelp}>
              about
            </button>
            {override && override !== "0" && <div>ddd = {override}</div>}
          </h2>
        </p>
      </div>
      <div>
        <SplashDiv game={game} julianDate={julianDate} appProp={appProp} />
      </div>

      <div>
        {game != null ? (
          <div>
            <div>
              <b>{gameLabel}: </b>
              {appPreNotes}
            </div>
            <div>
              <div>
                <table class="notesTable">
                  <tr>
                    <td class={venntdClass[0]}> {vennLabel[0]} </td>
                    <td class={venntdClass[1]}> {vennLabel[1]} </td>
                    <td class={venntdClass[2]}> {vennLabel[2]} </td>
                  </tr>
                  <tr>
                    <td class={venntdClass[3]}> {vennLabel[3]} </td>
                    <td class={venntdClass[4]}> {vennLabel[4]} </td>{" "}
                    <td class={venntdClass[5]}> {vennLabel[5]} </td>
                  </tr>
                </table>
              </div>
            </div>

            <div id="dropdownIn">
              <SearchableDropdown
                width="100"
                options={wineData}
                label="style"
                id="id"
                selectedVal={dropStyle}
                handleChange={(val) => BuildSelectionRow(val)}
              />
              <p></p>
              <div>
                <SelectButton
                  value={selectWineDisabled ? "" : appConfirm}
                  onSelectWineClick={() => handleWineSelection({ dropStyle })}
                />
              </div>
            </div>

            <WineSelection winePropValue={selectedStyle} />

            <div>________________________________________</div>

            <DivTurnHistory
              appProp={appProp}
              turnHistory={bottleHistory}
              tableData={wineData}
              vennLabel={vennLabel}
              venntdClass={venntdClass}
            />

            <div>
              <div>
                {getSommCredentials({
                  LSTastingCount,
                  todayAVGScore,
                  todayTastingCount,
                  todayBalthazarCount,
                  todayTotalNotes,
                  LSTotalScore,
                  LSBalthazarCount,
                  LSTotalNotes,
                  todayMMMDD,
                  isModalOpen,
                  game,
                  dailyBalthazar,
                  openingMessage,
                  appProp,
                })}
              </div>
            </div>
          </div>
        ) : (
          <div>No game yet.</div>
        )}
      </div>

      <Modal isOpen={isModalOpen} onClose={closeModal}>
        <h2 class="sofaSommTitle">
          <b>
            <i> {appTxt}</i>{" "}
          </b>{" "}
          &emsp;&emsp;
          <button class="sofaSommTitle" onClick={closeModal}>
            Next {appGameLabel}
          </button>
        </h2>
        <div>
          {divCountdownClock({
            timeLeftHH,
            timeLeftMM,
            timeLeftSS,
            julianDate,
            lastJulianPlayed,
          })}
        </div>
        {game > 0 && (
          <DivDailyFeedback
            wineScore={wineScore}
            wineScoreLabel={wineScoreLabel}
            gameBottle={gameBottle}
            gameSpills={gameSpills}
            game={game}
            gameNotesAcquired={gameNotesAcquired}
            venntdClass={venntdClass}
            vennLabel={vennLabel}
            wineData={wineData}
            dusanBottle={dusanBottle}
            dusanNotes={dusanNotes}
            postgameMessage={postgameMessage}
            appProp={appProp}
          />
        )}
        <div>
          <div>
            {getSommCredentials({
              LSTastingCount,
              todayAVGScore,
              todayTastingCount,
              todayBalthazarCount,
              todayTotalNotes,
              LSTotalScore,
              LSBalthazarCount,
              LSTotalNotes,
              todayMMMDD,
              isModalOpen,
              game,
              dailyBalthazar,
              openingMessage,
              appProp,
            })}
          </div>
        </div>
        {game > 0 && (
          <div>
            <button onClick={() => toggleBottleDiv()}>
              {showHideBottleDiv} Selection Details
            </button>
          </div>
        )}
        <div class={divBlockNone}>
          <DivTurnHistory
            appProp={appProp}
            turnHistory={bottleHistory}
            tableData={wineData}
            vennLabel={vennLabel}
            venntdClass={venntdClass}
          />
        </div>
        <p></p>.
      </Modal>
    </div>
  );
}
