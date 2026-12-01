import { getKeySwitchValue } from "./switchFunctions";

function copyText(
  todayBalthazarCount,
  todayAVGScore,
  todayTotalNotes,
  sommTitle,
  dailyBalthazar,
  todayMMMDD,
  openingMessage,
  appProp
) {
  const appTxt = appProp?.appTxt || "";
  const appGoodTurn = appProp?.goodTurn || "";
  const appBadTurn = appProp?.badTurn || "";
  const appRatingsHeader = appProp?.ratingsHeader || "";
  const appNotesHeader = appProp?.notesHeader || "";
  const appURL = appProp?.appURL || "";

  const line = dailyBalthazar.some((i) => i === 1)
    ? dailyBalthazar.map((i) => (i === 1 ? appGoodTurn : appBadTurn)).join("")
    : appGoodTurn.repeat(todayBalthazarCount);
  console.log("appGoodTurn" + appGoodTurn);
  console.log("appGoodTurn" + appBadTurn);

  const avgScoreText =
    appRatingsHeader + ": " + todayAVGScore + " - " + sommTitle;
  const totalNotesText = appNotesHeader + ": " + todayTotalNotes + "/18";

  const shareLink = appURL;
  const text =
    openingMessage +
    " \n" +
    appTxt +
    " Score for " +
    todayMMMDD +
    " \n" +
    line +
    " \n \n" +
    totalNotesText +
    " \n" +
    avgScoreText +
    " \n" +
    "Play #" +
    appTxt +
    " -> " +
    shareLink;

  navigator.clipboard
    .writeText(text)
    .then(() => {
      alert("Stats Copied to clipboard!");
    })
    .catch((err) => {
      console.error("Failed to copy:", err);
    });
}

function ShareButton({
  todayBalthazarCount,
  todayAVGScore,
  todayTotalNotes,
  dailyBalthazar,
  todayMMMDD,
  openingMessage,
  appProp,
}) {
  const appScoreFloors = appProp?.scoreFloors || [];
  const sommTitle = getKeySwitchValue(todayAVGScore, appScoreFloors);
  return (
    <button
      className="sofaSommHelp"
      onClick={() =>
        copyText(
          todayBalthazarCount,
          todayAVGScore,
          todayTotalNotes,
          sommTitle,
          dailyBalthazar,
          todayMMMDD,
          openingMessage,
          appProp
        )
      }
    >
      Share
    </button>
  );
}

function getSommCredentials({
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
}) {
  const appScoreFloors = appProp?.scoreFloors || [];
  const appResultsHeader = appProp?.resultsHeader || "";
  const appGamesHeader = appProp?.gamesHeader || "";
  const appRatingsHeader = appProp?.ratingsHeader || "";
  const appNotesHeader = appProp?.notesHeader || "";
  const appSweepsHeader = appProp?.sweepsHeader || "";

  const sommTitle = getKeySwitchValue(todayAVGScore, appScoreFloors);
  return (
    <div>
      <table>
        <tr>
          <td class="td-turnHistory">
            {" "}
            <b>{appResultsHeader}</b>
            {game != 1 && game != 2 && isModalOpen && (
              <ShareButton
                todayBalthazarCount={todayBalthazarCount}
                todayAVGScore={todayAVGScore}
                todayTotalNotes={todayTotalNotes}
                dailyBalthazar={dailyBalthazar}
                todayMMMDD={todayMMMDD}
                openingMessage={openingMessage}
                appProp={appProp}
              />
            )}
          </td>
        </tr>
      </table>
      <table className="statTable td-statBox alignRight">
        <tbody>
          <tr>
            <td>
              {appGamesHeader} {LSTastingCount}
            </td>
            <td>{appNotesHeader}</td>
            <td>{appSweepsHeader}</td>
            <td>{appRatingsHeader} </td>
          </tr>
          <tr>
            <td>Today</td>
            <td>{todayTotalNotes}</td>
            <td>{todayBalthazarCount}</td>
            <td>
              {todayAVGScore} {sommTitle}
            </td>
          </tr>
          <tr>
            <td>Totals</td>
            <td>{LSTotalNotes}</td>
            <td>{LSBalthazarCount}</td>
            <td>{LSTotalScore}</td>
          </tr>
          <tr>
            <td>Average</td>
            <td>{(LSTotalNotes / LSTastingCount).toFixed(1)}</td>
            <td>{((LSBalthazarCount / LSTastingCount) * 100).toFixed(0)}%</td>
            <td>{(LSTotalScore / LSTastingCount).toFixed(1)}</td>
          </tr>
        </tbody>
      </table>
    </div>
  );
}

export default getSommCredentials;
