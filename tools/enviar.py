#!/usr/bin/env python3
"""Despachador de turnos a los agentes del equipo (gateway Hermes local).

Uso:
  python enviar.py <perfil> <archivo_mensaje.md>
Guarda la respuesta en buzon/<perfil>.md y tools/respuestas/<perfil>-<ts>.json
"""
import sys, json, time, pathlib, urllib.request, urllib.error, datetime

BASE = pathlib.Path(r"C:\HelixCore\projects\equipo\gta6")
HERMES = pathlib.Path(r"C:\Users\gerar\AppData\Local\hermes")
HOST = "http://100.81.156.127:8642"


def key_for(profile):
    for f in (HERMES / "profiles" / profile / ".env", HERMES / ".env"):
        if f.exists():
            for line in f.read_text(encoding="utf-8", errors="ignore").splitlines():
                if line.strip().startswith("API_SERVER_KEY="):
                    return line.split("=", 1)[1].strip().strip('"').strip("'")
    raise SystemExit(f"sin API_SERVER_KEY para {profile}")


def call(method, url, key, body=None, timeout=60):
    data = json.dumps(body).encode("utf-8") if body is not None else None
    req = urllib.request.Request(url, data=data, method=method,
                                 headers={"Authorization": f"Bearer {key}", "Content-Type": "application/json"})
    try:
        with urllib.request.urlopen(req, timeout=timeout) as r:
            return r.status, json.loads(r.read().decode("utf-8") or "{}")
    except urllib.error.HTTPError as e:
        return e.code, e.read().decode("utf-8", "ignore")[:500]


def pref(profile):
    return f"{HOST}/p/{profile}" if profile != "arthur" else HOST


def ensure_session(profile, key):
    sid = f"gta6-{profile}"
    st, _ = call("GET", f"{pref(profile)}/api/sessions/{sid}", key)
    if st == 200:
        return sid
    st, body = call("POST", f"{pref(profile)}/api/sessions", key,
                    {"id": sid, "title": f"GTAll6 {profile}", "source": "api_server"}, 60)
    if st not in (201, 409):
        raise SystemExit(f"no pude crear la sesion {sid}: {st} {body}")
    return sid


def main():
    args = [a for a in sys.argv[1:] if not a.startswith("--")]
    profile, msgfile = args[0], args[1]
    msg = pathlib.Path(msgfile).read_text(encoding="utf-8")
    key = key_for(profile)
    sid = ensure_session(profile, key)
    t0 = time.time()
    st, body = call("POST", f"{pref(profile)}/api/sessions/{sid}/chat", key, {"message": msg}, timeout=7200)
    took = round(time.time() - t0, 1)
    stamp = datetime.datetime.now().strftime("%Y%m%d-%H%M%S")
    outdir = BASE / "tools" / "respuestas"
    outdir.mkdir(parents=True, exist_ok=True)
    (outdir / f"{profile}-{stamp}.json").write_text(
        json.dumps({"status": st, "took_s": took, "body": body}, ensure_ascii=False, indent=1)[:400000],
        encoding="utf-8")
    if isinstance(body, dict) and isinstance(body.get("message"), dict):
        content = body["message"].get("content") or ""
    else:
        content = str(body)
    buzon = BASE / "buzon"
    buzon.mkdir(parents=True, exist_ok=True)
    (buzon / f"{profile}.md").write_text(f"<!-- {stamp} turno de {profile} ({took}s, HTTP {st}) -->\n\n{content}\n", encoding="utf-8")
    print(json.dumps({"perfil": profile, "http": st, "took_s": took, "chars": len(content)}, ensure_ascii=False))


if __name__ == "__main__":
    main()
