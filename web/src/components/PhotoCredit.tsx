import type { Credit } from "../lib/credits";
import { licenseUrl, sourceUrl } from "../lib/photos";

const LINK = "underline underline-offset-2";

export function PhotoCredit({ credit }: { credit: Credit }) {
  const license = licenseUrl(credit.license);
  return (
    <>
      {credit.shows && `Shows ${credit.shows.replace(/\.$/, "")}. `}
      Photo by {credit.author},{" "}
      {license ? (
        <a className={LINK} href={license} target="_blank" rel="noreferrer">
          {credit.license}
        </a>
      ) : (
        credit.license.toLowerCase()
      )}
      , from{" "}
      <a className={LINK} href={sourceUrl(credit)} target="_blank" rel="noreferrer">
        Wikimedia Commons
      </a>
      . Resized, and in some cases cropped.
    </>
  );
}
