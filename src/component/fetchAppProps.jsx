import { useEffect, useState } from "react";

import { useQuery } from "@tanstack/react-query";

function fetchAppProps(dataLibrary) {
  console.log("dataLibrary: " + dataLibrary);
  return useQuery({
    queryKey: ["appProp"],
    queryFn: async () => {
      const responseURL =
        "https://raw.githubusercontent.com/paulember/paulember.github.io/refs/heads/main/src/data/" +
        dataLibrary +
        "/appProps.json";
      console.log("responseURL: " + responseURL);

      const res = await fetch(responseURL);
      console.log("response status:", res.status);
      console.log("response ok?:", res.ok);
      console.log("response headers:", [...res.headers.entries()]);
      const text = await res.text();
      console.log("response body:", text);
      return JSON.parse(text);

      return res.json();
    },
  });
}

export default fetchAppProps;
