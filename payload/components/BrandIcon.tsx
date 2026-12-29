import React from "react";

export function BrandIcon() {
  return (
    <span className="sg-admin-icon">
      <img
        src="/brand/logomark-dark.svg"
        alt="Soundgoose"
        width={20}
        height={20}
        className="sg-admin-icon__img sg-admin-icon__img--light"
      />
      <img
        src="/brand/logomark-light.svg"
        alt="Soundgoose"
        width={20}
        height={20}
        className="sg-admin-icon__img sg-admin-icon__img--dark"
      />
    </span>
  );
}
