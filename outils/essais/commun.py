"""Ce que les essais partagent : servir le site le temps de l'essai (rien à lancer dans une autre fenêtre) et ouvrir une page avec l'élève de son choix.

    import commun
    commun.servir()                                    # http://127.0.0.1:8766/, ferme tout seul à la fin du script
    g = await commun.page(navigateur, niveau="TSI")    # hors du compte : config.js est vidé, rien ne part au serveur ; g.err garde les erreurs
"""
import functools, http.server, os, socket, socketserver, threading

SITE = os.path.abspath(os.path.join(os.path.dirname(__file__), "..", ".."))
PORT = 8766
URL = f"http://127.0.0.1:{PORT}/"
CONF = "window.SIP_CONFIG = { supabaseUrl: '', supabaseAnonKey: '', etablissement: 'LPO Papara', dureeCycleJours: 60, questionsRevisionHebdo: 10 };"


class _Muet(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass


class _Serveur(socketserver.ThreadingMixIn, http.server.HTTPServer):
    daemon_threads = True
    request_queue_size = 256

    def server_bind(self):          # deux essais peuvent tourner ensemble sur le même port
        if hasattr(socket, "SO_REUSEPORT"): self.socket.setsockopt(socket.SOL_SOCKET, socket.SO_REUSEPORT, 1)
        super().server_bind()

    def handle_error(self, *a): pass


def servir():
    try: s = _Serveur(("127.0.0.1", PORT), functools.partial(_Muet, directory=SITE))
    except OSError: return None     # le site est déjà servi
    threading.Thread(target=s.serve_forever, daemon=True).start()
    return s


async def page(nav, L=1366, H=768, niveau="TSI", mobile=False, sombre=False, dpr=1):          # niveau="" : pas connecté
    c = await nav.new_context(viewport={"width": L, "height": H}, service_workers="block", color_scheme="dark" if sombre else "light", has_touch=mobile, is_mobile=mobile, device_scale_factor=dpr)
    await c.route("**/config.js*", lambda r: r.fulfill(status=200, content_type="application/javascript", body=CONF))
    if niveau: await c.add_init_script("try { if (!localStorage.getItem('sip_session')) localStorage.setItem('sip_session', JSON.stringify({ ok: true, jeton: 'demo-%s', eleve_id: 'demo-%s', nom: 'demo', niveau: '%s' })); } catch (e) { }" % (niveau, niveau, niveau))
    g = await c.new_page(); g.err = []
    g.on("pageerror", lambda e: g.err.append(str(e)[:300]))
    g.on("console", lambda m: g.err.append("console : " + m.text[:240]) if m.type == "error" and "ERR_" not in m.text and "Failed to load" not in m.text else None)
    return g
