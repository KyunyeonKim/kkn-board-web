import React from "react";

function FooterComponent() {
  return (
    <footer className="border-t border-slate-200 bg-white py-4 text-center text-sm text-slate-500">
      김규년 © {new Date().getFullYear()}
    </footer>
  );
}

export default FooterComponent;
