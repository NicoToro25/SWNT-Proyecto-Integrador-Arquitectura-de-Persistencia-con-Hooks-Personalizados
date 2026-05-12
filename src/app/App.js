"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.default = App;
var components_1 = require("@/components");
var lib_1 = require("@/lib");
function App() {
    return (<components_1.AppShell>
      <section className="hero-card">
        <p className="hero-card__label">Escalabilidad por diseño</p>
        <h2>{lib_1.APP_NAME}</h2>
        <p>{lib_1.APP_DESCRIPTION}</p>
        <dl className="hero-card__stats" aria-label="Base del proyecto">
          <div>
            <dt>Capas</dt>
            <dd>5</dd>
          </div>
          <div>
            <dt>Page size</dt>
            <dd>{lib_1.DEFAULT_PAGE_SIZE}</dd>
          </div>
          <div>
            <dt>Backend</dt>
            <dd>Supabase</dd>
          </div>
        </dl>
      </section>
    </components_1.AppShell>);
}
