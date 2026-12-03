import React from "react";
import { useState, useEffect } from "react";
import { getData_pdga } from "./fetchPDGAdata";

  function handleClearClick() {
  if (
    confirm(
      "Press OK to Clear Your Application Cache.\n \n THIS WILL REMOVE ALL RECORDS OF YOUR PREVIOUS GAMES. \n \n Press Cancel to return to the Splash Screen. "
    )
  ) {
    localStorage.removeItem("lastJulianPlayed", 0);
  } else {
  }
}

function handleDateOverrideClick() {
  const code = prompt(
    "Enter Code to Override Date Processing: 1234.\n\nTHIS MAY REMOVE RECORDS FROM YOUR PREVIOUS GAMES.\n\nLeave blank or press Cancel to return to the Splash Screen."
  );

  if (code && code.substring(0, 2) === "52") {
    // Get characters 3 to 5 (i.e., index 2, 3, and 4)
    const overrideValue = code.substring(2, 5);
    localStorage.setItem("dateOverride", overrideValue);
  } else {
    localStorage.setItem("dateOverride", "0");
  }
}

const QRCodeDiv = ({ appProp }) => {
  const appURL = appProp?.appURL || "";
  const qrCodeURL = appProp?.qrCodeURL;
  return (
    <div>
      {qrCodeURL ? (
        <img
          src={qrCodeURL}
          alt={`QR code for ${appURL}`}
          style={{ width: "200px", height: "200px" }}
        />
      ) : (
        <p>No QR code image available</p>
      )}
      {appURL && (
        <div>
          <a href={appURL} target="_blank" rel="noreferrer">
            {appURL}
          </a>
        </div>
      )}
    </div>
  );
};




function SplashDiv({ game, julianDate, appProp }) {

  const [pdgaData, setPdgaData] = useState([]);

  useEffect(() => {
    async function fetchPDGA() {
      try {
        const data = await getData_pdga("cease");
        setPdgaData(data);
      } catch (error) {
        console.error("PDGA request failed:", error);
      }
    }

    fetchPDGA();
  }, []);

 
  const appTxt = appProp?.appTxt || "";
  const splashGreeting = appProp?.splashGreeting || "";
  const appDocURL = appProp?.documentationURL || "";
  const appSourceURL = appProp?.sourceURL || "";
  const appSplashQuote = appProp?.splashQuote || "";


  

  if (game == null) {
   
    return (
      <div>
     
        
        
{pdgaData && pdgaData.map((player) => (
  <div key={player.pdga_number}>
    {player.first_name} {player.last_name}
    <br />
    PDGA: {player.pdga_number}
    <br />
    Classification: {player.classification}
    <br />
    Location: {player.state_prov}, {player.country}
    <br />
    Rating: {player.rating}
    <br />
    ######
  </div>
))}


        <h3> Welcome to {appTxt}! </h3>
        <p> {appTxt} is a game to test you knowldege of Vehicle Repair. </p>
        <p> Begin by clicking the Yellow START button above. </p>
        <table>
          <td class="splashQuote">{appSplashQuote}</td>
        </table>
        <p>
          {" "}
          For Instructions on How to Play and additional details check the
          Documentation{" "}
          <a href={appDocURL} target="_blank" rel="noreferrer">
            here
          </a>
          .{" "}
        </p>
        <p>
          {" "}
          The link can also be used to report issues or give the {appTxt} Team
          feedback. We would love to hear from you.
        </p>
        <h2> {splashGreeting} </h2>
        <QRCodeDiv appProp={appProp} />
        <div>&emsp;</div>
        <div>&emsp;</div>
        {appSourceURL && (
          <div>
            Data Source:&nbsp;
            <a href={appSourceURL} target="_blank" rel="noreferrer">
              {appSourceURL}
            </a>
          </div>
        )}
        <div>
          Additional Graphics: &nbsp;
          <a href="https://tenor.com/" target="_blank" rel="noreferrer">
            tenor.com{" "}
          </a>{" "}
        </div>{" "}
        <div>
          Try Our Daily Word Double Jumble Game:
          <div>
            <a
              href="https://flip5.vercel.app/"
              target="_blank"
              rel="noreferrer"
            >
              https://flip5.vercel.app/{" "}
            </a>{" "}
          </div>
        </div>
        <h2 class="sofaSommTitle ">
          {" "}
          <b>
            {" "}
            <i> {appTxt} </i>
          </b>
        </h2>
        <p>&nbsp;</p>
        <p>&nbsp;</p>
        <p>&nbsp;</p>
        <button class="resetButton" onClick={handleClearClick}>
          {" "}
          CC
        </button>
        <button class="resetButton" onClick={handleDateOverrideClick}>
          {" "}
          DT
        </button>
      </div>
    );
  }
}

export default SplashDiv;
