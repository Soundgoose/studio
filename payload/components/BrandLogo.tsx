import React from "react";

export function BrandLogo() {
  return (
    <div className="sg-admin-logo">
      <img
        src="/brand/Logo-Light.svg"
        alt="Soundgoose"
        width={148}
        height={29}
        className="sg-admin-logo__img sg-admin-logo__img--light"
      />
      <img
        src="/brand/Logo-Dark.svg"
        alt="Soundgoose"
        width={148}
        height={29}
        className="sg-admin-logo__img sg-admin-logo__img--dark"
      />
      <span className="sg-admin-logo__label">Blogs &amp; Newsletter</span>
    </div>
  );
}
