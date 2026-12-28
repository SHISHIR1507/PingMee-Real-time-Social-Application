import { useState } from "react";
import { LANGUAGE_TO_FLAG } from "../constants";

// Small flag for a language; renders nothing if unknown or if the image fails.
const LanguageFlag = ({ language }) => {
  const [failed, setFailed] = useState(false);
  if (!language || failed) return null;

  const langLower = language.toLowerCase();
  const countryCode = LANGUAGE_TO_FLAG[langLower];
  if (!countryCode) return null;

  return (
    <img
      src={`https://flagcdn.com/24x18/${countryCode}.png`}
      alt={`${langLower} flag`}
      className="h-3 mr-1 inline-block"
      onError={() => setFailed(true)}
    />
  );
};

export default LanguageFlag;
