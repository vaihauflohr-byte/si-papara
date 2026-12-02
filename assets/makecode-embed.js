/* SI Papara — MakeCode (makecode.microbit.org) intégré dans une page du site, en mode « controller » :
   la page garde elle-même les projets (MakeCode les lui demande au démarrage et les lui renvoie à chaque changement).
   Utilisé par la page Robots (entrainements/robots.html, assets/robots.js).

   Repris de @microbit/makecode-embed 0.7.6 (dist/esm/vanilla/makecode-frame-driver.js), la bibliothèque de la
   Micro:bit Educational Foundation pour intégrer MakeCode ; réduit à ce dont le site se sert et écrit en script
   classique (pas de module). https://github.com/microbit-foundation/makecode-embed

   MIT License — Copyright (c) 2024-2025 Micro:bit Educational Foundation and contributors
   Permission is hereby granted, free of charge, to any person obtaining a copy of this software and associated
   documentation files (the "Software"), to deal in the Software without restriction, including without limitation
   the rights to use, copy, modify, merge, publish, distribute, sublicense, and/or sell copies of the Software, and to
   permit persons to whom the Software is furnished to do so, subject to the following conditions:
   The above copyright notice and this permission notice shall be included in all copies or substantial portions of
   the Software.
   THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR IMPLIED, INCLUDING BUT NOT LIMITED TO
   THE WARRANTIES OF MERCHANTABILITY, FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
   AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER LIABILITY, WHETHER IN AN ACTION OF CONTRACT,
   TORT OR OTHERWISE, ARISING FROM, OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
   SOFTWARE. */
(function () {
  "use strict";

  // options : initialProjects() → promesse d'une liste de projets { header, text } ; onWorkspaceSave(e) (e.project) ;
  // onWorkspaceLoaded(e) ; onEditorContentLoaded(e) ; onTutorialEvent(e) ;
  // avec controller=2 seulement (MakeCode confie alors ces actions à la page) : onDownload({ name, hex }) (bouton
  // Télécharger), onSave({ name, hex }) (bouton Enregistrer), onBack() (flèche de retour)
  class Pilote {
    constructor(options, iframe) {
      this.options = options;
      this.iframe = iframe;           // fonction qui rend l'élément <iframe>
      this.ready = false;
      this.messageQueue = [];
      this.nextId = 0;
      this.pendingResponses = new Map();
      this._expectedOrigin = undefined;
      this.listener = (event) => this.recevoir(event);
    }

    expectedOrigin() {
      if (this._expectedOrigin) return this._expectedOrigin;
      const f = this.iframe(), src = f && f.src;
      if (src) { this._expectedOrigin = new URL(src).origin; return this._expectedOrigin; }
      return undefined;
    }

    recevoir(event) {
      const origine = this.expectedOrigin();
      if (!origine || event.origin !== origine) return;
      const data = event.data;
      if (typeof data !== "object" || data === null) return;
      if (data.type === "iframeclientready" || (data.type === "pxthost" && data.action === "editorcontentloaded")) {
        this.ready = true;
        this.messageQueue.forEach((m) => this.envoyerSansAttendre(m));
        this.messageQueue.length = 0;
      }
      if (data.type === "pxteditor" && data.id !== undefined) {
        // réponse à une demande de la page
        const attente = this.pendingResponses.get(data.id);
        if (attente) {
          this.pendingResponses.delete(data.id);
          if (data.success) attente.resolve(data);
          else attente.reject(data.error || new Error("MakeCode a répondu sans succès"));
        }
      } else if (data.type === "pxthost") {
        this.synchroniser(data);
        const o = this.options;
        switch (data.action) {
          case "tutorialevent": return o.onTutorialEvent && o.onTutorialEvent(data);
          case "workspacesave": return;          // traité dans synchroniser()
          case "workspaceloaded": return o.onWorkspaceLoaded && o.onWorkspaceLoaded(data);
          case "editorcontentloaded": return o.onEditorContentLoaded && o.onEditorContentLoaded(data);
        }
      } else if (data.download !== undefined) {
        if (this.options.onDownload) this.options.onDownload({ name: data.name, hex: data.download });
      } else if (data.save !== undefined) {
        if (this.options.onSave) this.options.onSave({ name: data.name, hex: data.save });
      } else if (data.cmd === "backtap") {
        if (this.options.onBack) this.options.onBack();
      }
    }

    async synchroniser(event) {
      let erreur;
      try {
        if (event.action === "workspacesync") {
          const projects = await this.options.initialProjects();
          this.envoyerSansAttendre(Object.assign({}, event, { success: true, projects, editor: {} }));
        } else if (event.action === "workspacesave") {
          if (this.options.onWorkspaceSave) this.options.onWorkspaceSave(event);
        }
      } catch (e) {
        erreur = e;
        console.error(e);
      } finally {
        // comme la bibliothèque d'origine : tout message de MakeCode qui attend une réponse reçoit cet accusé
        // (workspacesync a en plus reçu, juste avant, la réponse qui porte les projets)
        if (event.response) this.envoyerSansAttendre({ type: "pxthost", id: event.id, success: !erreur, error: erreur });
      }
    }

    initialize() {
      window.addEventListener("message", this.listener);
      const f = this.iframe();
      if (f && f.contentWindow) f.contentWindow.postMessage({ type: "iframeclientready" }, "*");
    }

    dispose() { window.removeEventListener("message", this.listener); }

    demander(message) {
      message.response = true;
      if (!message.id) message.id = String(this.nextId++);
      const id = message.id;
      const p = new Promise((resolve, reject) => this.pendingResponses.set(id, { resolve, reject, message }));
      this.envoyer(message);
      return p;
    }

    envoyer(message) {
      if (this.ready) this.envoyerSansAttendre(message);
      else this.messageQueue.push(message);
    }

    envoyerSansAttendre(message) {
      const f = this.iframe();
      if (f && f.contentWindow) f.contentWindow.postMessage(message, "*");
    }

    // projet : { header, text } (le header peut être partiel : MakeCode complète)
    importProject(options) { return this.demander(Object.assign({ type: "pxteditor", action: "importproject" }, options)); }
    // options : { markdown } — un tutoriel au format MakeCode
    importTutorial(options) { return this.demander(Object.assign({ type: "pxteditor", action: "importtutorial" }, options)); }
    saveProject() { return this.demander({ type: "pxteditor", action: "saveproject" }); }
    pair() { return this.demander({ type: "pxteditor", action: "pair" }); }
  }

  // l'adresse de MakeCode à mettre dans l'iframe (hash « editor » : pas de navigation dans l'historique de la page)
  function adresse(base, lang, controller, params) {
    const url = new URL(base);
    if (lang) url.searchParams.set("lang", lang);
    if (controller) url.searchParams.set("controller", String(controller));
    Object.keys(params || {}).forEach((k) => url.searchParams.set(k, params[k]));
    url.hash = "editor";
    return url.toString();
  }

  window.SIP_MAKECODE = { Pilote, adresse };
})();
