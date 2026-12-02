#!/usr/bin/env python3
"""
Local HTTP & JSON API server for SAS Bahasa Lampung Kelas 9.
Serves static files, persists exam config & student submissions (with camera snapshots),
and forwards submitted answers automatically to Google Spreadsheet if configured.
"""
import hashlib
import http.server
import json
import os
import re
import socketserver
import threading
import urllib.request
from datetime import datetime, timezone

# Default PIN: GURU2026
PROCTOR_PIN_HASH = "7ecd877ee832f0dd6af73c1b9066cf494b2e3aec33bdaeaee040f7570d5d5039"

BASE_DIR = os.path.dirname(os.path.abspath(__file__))
DATA_DIR = os.path.join(BASE_DIR, "data")
SNAPSHOTS_DIR = os.path.join(DATA_DIR, "snapshots")
os.makedirs(DATA_DIR, exist_ok=True)
os.makedirs(SNAPSHOTS_DIR, exist_ok=True)

SUBMISSIONS_FILE = os.path.join(DATA_DIR, "submissions.json")
CONFIG_FILE = os.path.join(DATA_DIR, "config.json")
LOCK = threading.Lock()

DEFAULT_CONFIG = {
    "accessCode": "SASLAMPUNG9",
    "durationMinutes": 90,
    "showScoreToStudent": True,
    "spreadsheetUrl": "",
}


def read_json(path, default):
    if not os.path.exists(path):
        return default
    try:
        with open(path, "r", encoding="utf-8") as f:
            return json.load(f)
    except Exception:
        return default


def write_json(path, data):
    tmp_path = f"{path}.tmp"
    with open(tmp_path, "w", encoding="utf-8") as f:
        json.dump(data, f, ensure_ascii=False, indent=2)
    os.replace(tmp_path, path)


def _safe_key(raw):
    return re.sub(r"[^a-zA-Z0-9_-]", "_", str(raw or "unknown"))[:120]


def _student_key(name, cls):
    return f"{str(name or '').strip().lower()}__{str(cls or '').strip().upper()}"


def _merge_snapshot_lists(existing_list, incoming_list):
    merged = {}
    for snap in (existing_list or []) + (incoming_list or []):
        if isinstance(snap, dict) and snap.get("image"):
            k = f"{snap.get('time', '')}_{snap.get('tag', '')}"
            merged[k] = snap
    return sorted(merged.values(), key=lambda s: str(s.get("time", "")))


def save_camera_bundle(bundle):
    snaps = bundle.get("snapshots") or []
    if not isinstance(snaps, list) or len(snaps) == 0:
        return None
    sub_id = str(bundle.get("submissionId") or bundle.get("id") or "").strip()
    name = str(bundle.get("studentName") or "").strip()
    cls = str(bundle.get("studentClass") or "").strip()
    s_key = _student_key(name, cls)
    bundle_key = f"sub_{_safe_key(sub_id)}" if sub_id else f"live_{_safe_key(s_key)}"
    target_path = os.path.join(SNAPSHOTS_DIR, f"{bundle_key}.json")

    prev = read_json(target_path, {})
    extra_snaps = []
    live_path = os.path.join(SNAPSHOTS_DIR, f"live_{_safe_key(s_key)}.json")
    if sub_id and os.path.exists(live_path):
        live_prev = read_json(live_path, {})
        extra_snaps = live_prev.get("snapshots") or []
        try:
            os.remove(live_path)
        except OSError:
            pass

    merged_snaps = _merge_snapshot_lists((prev.get("snapshots") or []) + extra_snaps, snaps)
    saved = {
        "key": bundle_key,
        "submissionId": sub_id or prev.get("submissionId", ""),
        "studentName": name or prev.get("studentName", ""),
        "studentClass": cls or prev.get("studentClass", ""),
        "submittedAt": bundle.get("submittedAt") or prev.get("submittedAt", ""),
        "updatedAt": datetime.now(timezone.utc).isoformat(),
        "snapshots": merged_snaps,
    }
    write_json(target_path, saved)
    return saved


def list_camera_bundles():
    if not os.path.exists(SNAPSHOTS_DIR):
        return []
    bundles = []
    for fname in os.listdir(SNAPSHOTS_DIR):
        if fname.endswith(".json"):
            item = read_json(os.path.join(SNAPSHOTS_DIR, fname), None)
            if isinstance(item, dict) and item.get("snapshots"):
                bundles.append(item)
    bundles.sort(key=lambda b: str(b.get("updatedAt") or b.get("submittedAt") or ""), reverse=True)
    return bundles


def forward_to_spreadsheet_async(spreadsheet_url, record):
    if not spreadsheet_url or not spreadsheet_url.startswith(("http://", "https://")):
        return

    payload = dict(record)
    payload.pop("snapshots", None)
    payload.pop("cameraSnapshots", None)

    def _send():
        try:
            body = json.dumps(payload, ensure_ascii=False).encode("utf-8")
            req = urllib.request.Request(
                spreadsheet_url,
                data=body,
                headers={"Content-Type": "text/plain;charset=utf-8"},
                method="POST",
            )
            with urllib.request.urlopen(req, timeout=15) as resp:
                resp.read()
        except Exception:
            pass

    threading.Thread(target=_send, daemon=True).start()


class ExamRequestHandler(http.server.SimpleHTTPRequestHandler):
    def __init__(self, *args, **kwargs):
        super().__init__(*args, directory=BASE_DIR, **kwargs)

    def _send_json(self, payload, status=200):
        body = json.dumps(payload, ensure_ascii=False).encode("utf-8")
        self.send_response(status)
        self.send_header("Content-Type", "application/json; charset=utf-8")
        self.send_header("Content-Length", str(len(body)))
        self.send_header("Cache-Control", "no-store")
        self.end_headers()
        self.wfile.write(body)

    def _read_body(self):
        length = int(self.headers.get("Content-Length", "0"))
        raw = self.rfile.read(length) if length > 0 else b"{}"
        return json.loads(raw.decode("utf-8"))

    def do_GET(self):
        if self.path.split("?")[0] == "/api/config":
            with LOCK:
                cfg = read_json(CONFIG_FILE, DEFAULT_CONFIG.copy())
            return self._send_json(cfg)
        if self.path.split("?")[0] == "/api/submissions":
            with LOCK:
                subs = read_json(SUBMISSIONS_FILE, [])
                bundles = {b.get("submissionId"): b.get("snapshots", []) for b in list_camera_bundles() if b.get("submissionId")}
                for s in subs:
                    if not s.get("snapshots") and s.get("id") in bundles:
                        s["snapshots"] = bundles[s["id"]]
            return self._send_json(subs)
        if self.path.split("?")[0] == "/api/snapshots":
            with LOCK:
                bundles = list_camera_bundles()
            return self._send_json(bundles)
        return super().do_GET()

    def do_POST(self):
        if self.path.split("?")[0] == "/api/verify-pin":
            try:
                data = self._read_body()
                pin = str(data.get("pin", "")).strip().upper().encode("utf-8")
                valid = hashlib.sha256(pin).hexdigest() == PROCTOR_PIN_HASH
                return self._send_json({"valid": valid})
            except Exception as exc:
                return self._send_json({"valid": False, "error": str(exc)}, status=400)

        if self.path.split("?")[0] == "/api/config":
            try:
                data = self._read_body()
                with LOCK:
                    cfg = read_json(CONFIG_FILE, DEFAULT_CONFIG.copy())
                    cfg.update({
                        "accessCode": str(data.get("accessCode", cfg["accessCode"])).strip().upper(),
                        "durationMinutes": int(data.get("durationMinutes", cfg["durationMinutes"])),
                        "showScoreToStudent": bool(data.get("showScoreToStudent", cfg["showScoreToStudent"])),
                        "spreadsheetUrl": str(data.get("spreadsheetUrl", cfg.get("spreadsheetUrl", ""))).strip(),
                    })
                    write_json(CONFIG_FILE, cfg)
                return self._send_json(cfg)
            except Exception as exc:
                return self._send_json({"error": str(exc)}, status=400)

        if self.path.split("?")[0] == "/api/snapshots":
            try:
                bundle = self._read_body()
                with LOCK:
                    saved = save_camera_bundle(bundle)
                return self._send_json({"ok": True, "count": len(saved.get("snapshots", [])) if saved else 0}, status=201)
            except Exception as exc:
                return self._send_json({"error": str(exc)}, status=400)

        if self.path.split("?")[0] == "/api/submissions":
            try:
                record = self._read_body()
                with LOCK:
                    if isinstance(record.get("snapshots"), list) and len(record["snapshots"]) > 0:
                        save_camera_bundle({
                            "submissionId": record.get("id"),
                            "studentName": record.get("studentName"),
                            "studentClass": record.get("studentClass"),
                            "submittedAt": record.get("submittedAt"),
                            "snapshots": record.get("snapshots"),
                        })
                    clean_record = dict(record)
                    clean_record["snapshots"] = []
                    subs = read_json(SUBMISSIONS_FILE, [])
                    subs = [s for s in subs if s.get("id") != clean_record.get("id")]
                    subs.insert(0, clean_record)
                    write_json(SUBMISSIONS_FILE, subs)
                    cfg = read_json(CONFIG_FILE, DEFAULT_CONFIG.copy())
                    sheet_url = str(cfg.get("spreadsheetUrl", "")).strip()
                if sheet_url:
                    forward_to_spreadsheet_async(sheet_url, clean_record)
                return self._send_json({"ok": True, "id": record.get("id")}, status=201)
            except Exception as exc:
                return self._send_json({"error": str(exc)}, status=400)

        return self._send_json({"error": "Not found"}, status=404)

    def do_DELETE(self):
        path_only = self.path.split("?")[0]
        if path_only == "/api/submissions":
            query = self.path.split("?", 1)[1] if "?" in self.path else ""
            target_id = ""
            if query:
                from urllib.parse import parse_qs
                target_id = (parse_qs(query).get("id") or [""])[0].strip()
            with LOCK:
                if target_id:
                    subs = read_json(SUBMISSIONS_FILE, [])
                    subs = [s for s in subs if str(s.get("id") or "") != target_id]
                    write_json(SUBMISSIONS_FILE, subs)
                    snap_path = os.path.join(SNAPSHOTS_DIR, f"sub_{_safe_key(target_id)}.json")
                    if os.path.exists(snap_path):
                        try:
                            os.remove(snap_path)
                        except OSError:
                            pass
                else:
                    write_json(SUBMISSIONS_FILE, [])
            return self._send_json({"ok": True, "deletedId": target_id or None})
        if path_only == "/api/snapshots":
            with LOCK:
                if os.path.exists(SNAPSHOTS_DIR):
                    for fname in os.listdir(SNAPSHOTS_DIR):
                        if fname.endswith(".json"):
                            try:
                                os.remove(os.path.join(SNAPSHOTS_DIR, fname))
                            except OSError:
                                pass
            return self._send_json({"ok": True})
        return self._send_json({"error": "Not found"}, status=404)


def run(port=8077):
    socketserver.TCPServer.allow_reuse_address = True
    with socketserver.ThreadingTCPServer(("0.0.0.0", port), ExamRequestHandler) as httpd:
        print(f"SAS Bahasa Lampung Kelas 9 berjalan di http://localhost:{port}")
        print(f"Panel Pengawas: http://localhost:{port}/pengawas.html")
        httpd.serve_forever()


if __name__ == "__main__":
    import sys
    port = int(sys.argv[1]) if len(sys.argv) > 1 else 8077
    run(port)
