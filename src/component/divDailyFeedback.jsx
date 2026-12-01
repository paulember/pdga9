import React from "react";
import "./../App.css";
import "./../styles.css";
import { getBeforeAfterCounts } from "./getTargetNotes6";
import { extractNumbers } from "./switchFunctions";

function handleClickTastingNote(i, wineData, vennLabel) {
  const matchingWines = wineData.filter(
    (wine) =>
      wine.tastingNote[0] === vennLabel[i] ||
      wine.tastingNote[1] === vennLabel[i] ||
      wine.tastingNote[2] === vennLabel[i] ||
      wine.tastingNote[3] === vennLabel[i] ||
      wine.tastingNote[4] === vennLabel[i]
  );

  const matchingWinesLength = matchingWines.length;
  let wineMatchList = "\nOscar Year(s) for " + vennLabel[i] + ": \n \n";

  for (let j = 0; j < matchingWinesLength; j++) {
    wineMatchList = wineMatchList + matchingWines[j].style;
    wineMatchList = wineMatchList + "\n";
  }
  alert(wineMatchList);
}

const DivBestSelect = ({ wineData, dusanBottle, dusanNotes, bestPickLink }) => {
  const encodedBottle = encodeURIComponent(dusanBottle.toLowerCase());
 
  return (
    <table>
      <tr>
        <td className="td-magnum">
          Best Diagnosis:{" "}
          <a
            href={`${bestPickLink}${encodedBottle}`}
            target="_blank"
            rel="noopener noreferrer"
          >
            {dusanBottle}
          </a>{" "}
          {dusanNotes}
        </td>
      </tr>
    </table>
  );
};

const DivTurnHistory = ({
  appProp,
  turnHistory,
  tableData,
  vennLabel,
  venntdClass,
}) => {
  const appTurnHeader = appProp?.turnHeader || "";
  const appTurnLabel = appProp?.turnLabel || "turn";

  return (
    <div>
      <table>
        <thead>
          <tr>
            <td className="td-turnHistory">{appTurnHeader}</td>
          </tr>
        </thead>
        <tbody>
          {Array.from({ length: 6 }).map((_, i) => {
            if (i < turnHistory.length) {
              return (
                <tr key={i}>
                  <td className="td-turnHistory">{turnHistory[i]}</td>
                </tr>
              );
            } else {
              return (
                <tr key={i}>
                  <td className="td-turnHistory">
                    {appTurnLabel} {i + 1}
                  </td>
                </tr>
              );
            }
          })}
        </tbody>
      </table>
    </div>
  );
};

function DivDailyFeedback({
  wineScore,
  wineScoreLabel,
  gameBottle,
  gameSpills,
  game,
  gameNotesAcquired,
  venntdClass,
  vennLabel,
  wineData,
  dusanBottle,
  dusanNotes,
  postgameMessage,
  appProp,
}) {
  const bestPickURL = appProp?.bestPickURL || "";
  const bestPickLink = bestPickURL;
  const gameLabel = appProp?.gameLabel || "";
  const scoreLabel = appProp?.ratingsHeader || "";
  return (
    <div>
      {game != 1 && game != 2 ? (
        <h1 class="h1-last-game-banner"> </h1>
      ) : (
        <h2>
          {" "}
          {gameLabel} {game} of 3{" "}
        </h2>
      )}

      {postgameMessage[game - 1] && (
        <table className="modalTable">
          <tr>
            <td className="td-postgameMsg">
              <b>{postgameMessage[game - 1]}</b>
            </td>
          </tr>
        </table>
      )}

      <table>
        <tr>
          <td class="td-modalWineScore">
            {" "}
            <b>{wineScoreLabel} </b>{" "}
          </td>
        </tr>
        <tr>
          <td class="td-modalWineScore">
            {scoreLabel}: {wineScore}
          </td>
        </tr>
      </table>
      <table>
        <div>
          <div class="notesTable">
            <button
              class={venntdClass[0]}
              onClick={() => handleClickTastingNote(0, wineData, vennLabel)}
            >
              {" "}
              {vennLabel[0]}
            </button>
            <button
              class={venntdClass[1]}
              onClick={() => handleClickTastingNote(1, wineData, vennLabel)}
            >
              {" "}
              {vennLabel[1]}
            </button>
            <button
              class={venntdClass[2]}
              onClick={() => handleClickTastingNote(2, wineData, vennLabel)}
            >
              {" "}
              {vennLabel[2]}
            </button>
          </div>
          <div class="notesTable">
            <button
              class={venntdClass[3]}
              onClick={() => handleClickTastingNote(3, wineData, vennLabel)}
            >
              {" "}
              {vennLabel[3]}
            </button>
            <button
              class={venntdClass[4]}
              onClick={() => handleClickTastingNote(4, wineData, vennLabel)}
            >
              {" "}
              {vennLabel[4]}
            </button>
            <button
              class={venntdClass[5]}
              onClick={() => handleClickTastingNote(5, wineData, vennLabel)}
            >
              {" "}
              {vennLabel[5]}
            </button>
          </div>
          Click Sympton for related Diagnoses
        </div>
        <div>
          <DivBestSelect
            wineData={wineData}
            dusanBottle={dusanBottle}
            dusanNotes={dusanNotes}
            bestPickLink={bestPickLink}
          />
        </div>
      </table>
    </div>
  );
}
export { DivDailyFeedback, DivTurnHistory };