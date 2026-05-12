"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.AppShell = AppShell;
function AppShell(_a) {
    var children = _a.children;
    return (<div className="app-shell">
      <header className="app-shell__header">
        <div>
          <p className="app-shell__eyebrow">TaskMaster AI</p>
          <h1 className="app-shell__title">Base profesional React + TypeScript + Supabase</h1>
        </div>
      </header>

      <main className="app-shell__content">{children}</main>
    </div>);
}
