// duoLOLGo pour Windows : la même appli que le site, plus la lecture du client LoL.
// Lecture seule : rien n'est envoyé au client ni au jeu, aucune mémoire n'est lue.
#![cfg_attr(not(debug_assertions), windows_subsystem = "windows")]
use base64::Engine;
use serde::{Deserialize, Serialize};
use serde_json::{json, Value};
use std::{env, fs, path::PathBuf, sync::{atomic::{AtomicBool, Ordering::Relaxed}, Mutex}, thread::sleep, time::Duration};
use tauri::{menu::{Menu, MenuItem}, tray::{MouseButton, MouseButtonState, TrayIconBuilder, TrayIconEvent}, AppHandle, Emitter, Manager, PhysicalPosition, WindowEvent};
use tauri_plugin_autostart::ManagerExt;
use tauri_plugin_updater::UpdaterExt;
use tauri_plugin_global_shortcut::{Code, GlobalShortcutExt, Shortcut, ShortcutState};
use windows_sys::Win32::{Foundation::RECT, UI::WindowsAndMessaging::{GetForegroundWindow, GetWindowRect, GetWindowTextW, SetWindowPos, ShowWindow, HWND_TOPMOST, SWP_HIDEWINDOW, SWP_NOACTIVATE, SWP_NOMOVE, SWP_NOSIZE, SWP_SHOWWINDOW, SW_SHOWNOACTIVATE}};

#[derive(Clone, Serialize, Deserialize)]
#[serde(default)]
struct Cfg { overlay: bool, corner: u8, popup: bool }
impl Default for Cfg { fn default() -> Self { Cfg { overlay: true, corner: 0, popup: true } } }
#[derive(Default)]
struct St { cfg: Mutex<Cfg>, last: Mutex<Value>, game: AtomicBool, hidden: AtomicBool, preview: AtomicBool }

/* ---------- client LoL ---------- */
fn agent(insecure: bool, secs: u64) -> ureq::Agent {
    // Le client LoL présente un certificat maison : accepté uniquement pour 127.0.0.1
    ureq::Agent::config_builder().timeout_global(Some(Duration::from_secs(secs))).proxy(if insecure { None } else { ureq::Proxy::try_from_env() })
        .tls_config(ureq::tls::TlsConfig::builder().disable_verification(insecure).build()).build().into()
}
fn lol_dir() -> PathBuf {
    if let Ok(d) = env::var("LOL_DIR") { return d.into(); }
    let meta = PathBuf::from(env::var("ProgramData").unwrap_or("C:/ProgramData".into())).join("Riot Games/Metadata/league_of_legends.live/league_of_legends.live.product_settings.yaml");
    fs::read_to_string(meta).ok().and_then(|s| s.lines().find_map(|l| l.trim().strip_prefix("product_install_full_path:").map(|p| PathBuf::from(p.trim().trim_matches('"'))))).unwrap_or("C:/Riot Games/League of Legends".into())
}
fn get_json(url: &str, auth: Option<&str>) -> Option<Value> {
    let a = agent(true, 4); let mut r = a.get(url); if let Some(x) = auth { r = r.header("authorization", x); }
    r.call().ok()?.body_mut().with_config().limit(30_000_000).read_json().ok()
}
fn lcu_get(path: &str) -> Option<Value> {
    let s = fs::read_to_string(lol_dir().join("lockfile")).ok()?; let p: Vec<&str> = s.trim().split(':').collect(); if p.len() < 5 { return None; }
    let port: u16 = p[2].parse().ok()?; let proto = if p[4] == "http" { "http" } else { "https" };
    get_json(&format!("{proto}://127.0.0.1:{port}{path}"), Some(&format!("Basic {}", base64::engine::general_purpose::STANDARD.encode(format!("riot:{}", p[3])))))
}
fn live_get() -> Option<Value> {
    let port = env::var("LIVE_PORT").ok().and_then(|p| p.parse::<u16>().ok()).unwrap_or(2999); let proto = if env::var("LIVE_PROTO").as_deref() == Ok("http") { "http" } else { "https" };
    get_json(&format!("{proto}://127.0.0.1:{port}/liveclientdata/allgamedata"), None).filter(|v| v["allPlayers"].is_array())
}
fn snapshot() -> Value {
    let phase = lcu_get("/lol-gameflow/v1/gameflow-phase"); let ph = phase.as_ref().and_then(|p| p.as_str()).unwrap_or("").to_string();
    let select = if ph == "ChampSelect" { lcu_get("/lol-champ-select/v1/session") } else { None };
    let live = if matches!(ph.as_str(), "" | "GameStart" | "InProgress" | "Reconnect") { live_get() } else { None };
    let full = fs::read_to_string(lol_dir().join("Config/game.cfg")).ok().map(|s| s.lines().any(|l| l.trim() == "WindowMode=0")).unwrap_or(false);
    json!({ "client": phase.is_some(), "phase": ph, "select": select, "live": live, "fullscreen": full })
}

/* ---------- commandes de la page ---------- */
#[tauri::command]
fn state(s: tauri::State<St>) -> Value { s.last.lock().unwrap().clone() }
#[tauri::command]
fn cfg(s: tauri::State<St>) -> Cfg { s.cfg.lock().unwrap().clone() }
fn cfg_path(a: &AppHandle) -> Option<PathBuf> { a.path().app_config_dir().ok().map(|d| d.join("reglages.json")) }
#[tauri::command]
fn set_cfg(a: AppHandle, s: tauri::State<St>, c: Cfg) -> Result<(), String> {
    *s.cfg.lock().unwrap() = c.clone(); let p = cfg_path(&a).ok_or("dossier")?;
    fs::create_dir_all(p.parent().unwrap()).and_then(|_| fs::write(&p, serde_json::to_vec(&c).unwrap())).map_err(|e| e.to_string())
}
#[tauri::command]
fn auto(a: AppHandle, on: Option<bool>) -> Result<bool, String> {
    let m = a.autolaunch(); match on { Some(true) => m.enable().map_err(|e| e.to_string())?, Some(false) => m.disable().map_err(|e| e.to_string())?, None => {} } m.is_enabled().map_err(|e| e.to_string())
}
#[tauri::command(async)]
fn lcu(path: String) -> Result<Value, String> { // seulement l'historique et le rang
    let ok = path == "/lol-match-history/v1/products/lol/current-summoner/matches?begIndex=0&endIndex=19" || path == "/lol-ranked/v1/current-ranked-stats"
        || ["/lol-match-history/v1/games/", "/lol-match-history/v1/game-timelines/"].iter().any(|p| path.strip_prefix(p).is_some_and(|x| !x.is_empty() && x.bytes().all(|b| b.is_ascii_digit())));
    if !ok { return Err("chemin refusé".into()); } lcu_get(&path).ok_or("client".into())
}
#[tauri::command(async)]
fn duel(my: String, opp: String, pos: String) -> Result<Value, String> { // OP.GG : deux noms de champions et un poste, rien d'autre
    let ok = |s: &str| !s.is_empty() && s.len() < 30 && s.bytes().all(|b| b.is_ascii_uppercase() || b == b'_');
    if !ok(&my) || !ok(&opp) || !["top", "jungle", "mid", "adc", "support"].contains(&pos.as_str()) { return Err("format".into()); }
    let a = agent(false, 12); let post = |b: Value, sid: Option<String>| -> Result<(Value, Option<String>), String> {
        let mut r = a.post("https://mcp-api.op.gg/mcp").header("accept", "application/json,text/event-stream").header("user-agent", "mcp-client/1.0"); if let Some(s) = sid { r = r.header("mcp-session-id", s); }
        let mut x = r.send_json(b).map_err(|e| e.to_string())?; let sid = x.headers().get("mcp-session-id").and_then(|h| h.to_str().ok()).map(String::from); let t = x.body_mut().read_to_string().map_err(|e| e.to_string())?;
        let l = t.lines().map(|l| l.trim_start_matches("data: ")).filter(|l| l.starts_with('{')).last().ok_or("vide")?; Ok((serde_json::from_str(l).map_err(|e| e.to_string())?, sid)) };
    let (_, sid) = post(json!({"jsonrpc":"2.0","id":1,"method":"initialize","params":{"protocolVersion":"2025-06-18","capabilities":{},"clientInfo":{"name":"mcp-client","version":"1"}}}), None)?;
    let (r, _) = post(json!({"jsonrpc":"2.0","id":2,"method":"tools/call","params":{"name":"lol_get_lane_matchup_guide","arguments":{"my_champion":my,"opponent_champion":opp,"position":pos,"lang":"en_US"}}}), sid)?;
    let d: Value = serde_json::from_str(r["result"]["content"][0]["text"].as_str().ok_or("réponse")?).map_err(|e| e.to_string())?;
    Ok(json!({ "lane": d["data"]["lane_advantage_champion"], "solo": d["data"]["lane_solo_kill_advantage_champion"], "style": d["data"]["recommended_play_style"] }))
}
#[tauri::command]
fn preview(a: AppHandle, s: tauri::State<St>, payload: Option<Value>) { s.preview.store(payload.is_some(), Relaxed); let _ = a.emit_to("overlay", "demo", payload); }

#[tauri::command]
fn version(a: AppHandle) -> String { a.package_info().version.to_string() }
// Au lancement puis toutes les 6 h : dernière release GitHub. L'archive doit porter notre signature, sinon elle est refusée.
fn update_loop(a: AppHandle) {
    sleep(Duration::from_secs(4)); loop {
        while matches!(a.state::<St>().last.lock().unwrap()["phase"].as_str().unwrap_or(""), "ChampSelect" | "GameStart" | "InProgress" | "Reconnect") || a.state::<St>().game.load(Relaxed) { sleep(Duration::from_secs(20)); } // jamais pendant une partie
        let b = a.clone(); let r: Result<(), String> = tauri::async_runtime::block_on(async move {
            if let Some(u) = b.updater().map_err(|e| e.to_string())?.check().await.map_err(|e| e.to_string())? { let _ = b.emit("maj", &u.version); u.download_and_install(|_, _| {}, || {}).await.map_err(|e| e.to_string())?; } Ok(()) });
        if let Err(e) = r { eprintln!("mise à jour : {e}"); } sleep(Duration::from_secs(6 * 3600));
    }
}

/* ---------- fenêtres ---------- */
fn open(a: &AppHandle) { if let Some(w) = a.get_webview_window("main") { let _ = w.show(); let _ = w.unminimize(); let _ = w.set_focus(); } }
fn game_rect() -> Option<RECT> { // rectangle du jeu s'il est au premier plan
    unsafe { let h = GetForegroundWindow(); if h.is_null() { return None; } let mut b = [0u16; 128]; let n = GetWindowTextW(h, b.as_mut_ptr(), 128);
        if String::from_utf16_lossy(&b[..n.max(0) as usize]) != env::var("LOL_TITLE").unwrap_or("League of Legends (TM) Client".into()) { return None; } let mut r: RECT = std::mem::zeroed(); (GetWindowRect(h, &mut r) != 0).then_some(r) }
}
// Montre ou cache le panneau sans jamais prendre le clavier au jeu
fn reveal(w: &tauri::WebviewWindow, on: bool) { if let Ok(h) = w.hwnd() { unsafe { SetWindowPos(h.0 as _, HWND_TOPMOST, 0, 0, 0, 0, SWP_NOMOVE | SWP_NOSIZE | SWP_NOACTIVATE | if on { SWP_SHOWWINDOW } else { SWP_HIDEWINDOW }); } } }
fn overlay_loop(a: AppHandle) {
    let (mut shown, mut key, mut at) = (false, false, (i32::MIN, 0)); let f9 = Shortcut::new(None, Code::F9);
    loop {
        sleep(Duration::from_millis(350)); let s = a.state::<St>(); let Some(w) = a.get_webview_window("overlay") else { continue }; let (game, pv) = (s.game.load(Relaxed), s.preview.load(Relaxed));
        if game != key { let g = a.global_shortcut(); if game { let _ = g.register(f9); } else { let _ = g.unregister(f9); s.hidden.store(false, Relaxed); } key = game; } // F9 n'est pris que pendant une partie
        let c = s.cfg.lock().unwrap().clone(); let r = if pv { w.primary_monitor().ok().flatten().map(|m| RECT { left: m.position().x, top: m.position().y, right: m.position().x + m.size().width as i32, bottom: m.position().y + m.size().height as i32 }) } else if game && c.overlay && !s.hidden.load(Relaxed) { game_rect() } else { None };
        match r { Some(r) => { let z = w.outer_size().unwrap_or_default(); let (ww, hh) = (z.width as i32, z.height as i32);
                let p = (if c.corner % 2 == 0 { r.left + 14 } else { r.right - ww - 14 }, if c.corner < 2 { r.top + 90 } else { r.top + (r.bottom - r.top - hh) / 2 }); if p != at { let _ = w.set_position(PhysicalPosition::new(p.0, p.1)); at = p; }
                if !shown { let _ = w.set_ignore_cursor_events(true); reveal(&w, true); shown = true; } }
            None => if shown { reveal(&w, false); shown = false; } }
    }
}
fn poll_loop(a: AppHandle) {
    let mut was = String::new(); loop {
        let v = snapshot(); let s = a.state::<St>(); let (sel, live) = (v["select"].is_object(), v["live"].is_object()); s.game.store(live, Relaxed);
        let same = *s.last.lock().unwrap() == v; if !same { *s.last.lock().unwrap() = v.clone(); let _ = a.emit("lol", &v); }
        let ph = v["phase"].as_str().unwrap_or("").to_string(); if ph == "ChampSelect" && was != ph && s.cfg.lock().unwrap().popup { if let Some(w) = a.get_webview_window("main") { if !w.is_visible().unwrap_or(false) { let _ = w.show(); } if let Ok(h) = w.hwnd() { unsafe { ShowWindow(h.0 as _, SW_SHOWNOACTIVATE); } } } } was = ph;
        sleep(Duration::from_millis(if live || sel { 1500 } else { 3000 }));
    }
}
fn main() {
    tauri::Builder::default()
        .plugin(tauri_plugin_single_instance::init(|a, _, _| open(a)))
        .plugin(tauri_plugin_autostart::init(tauri_plugin_autostart::MacosLauncher::LaunchAgent, Some(vec!["--range"])))
        .plugin(tauri_plugin_global_shortcut::Builder::new().with_handler(|a, _, e| if e.state() == ShortcutState::Pressed { let h = &a.state::<St>().hidden; h.store(!h.load(Relaxed), Relaxed); }).build())
        .plugin(tauri::plugin::Builder::<tauri::Wry>::new("liens").on_navigation(|_, u| { // la fenêtre reste sur l'appli ; OP.GG s'ouvre dans le navigateur
            if matches!(u.host_str(), Some("tauri.localhost")) || u.scheme() == "blob" || u.as_str() == "about:blank" { return true; }
            if u.scheme() == "https" && u.host_str() == Some("op.gg") { let _ = std::process::Command::new("rundll32").args(["url.dll,FileProtocolHandler", u.as_str()]).spawn(); } false
        }).build())
        .plugin(tauri_plugin_updater::Builder::new().build())
        .manage(St::default())
        .invoke_handler(tauri::generate_handler![state, cfg, set_cfg, auto, lcu, duel, preview, version])
        .setup(|app| {
            let a = app.handle().clone(); if let Some(c) = cfg_path(&a).and_then(|p| fs::read(p).ok()).and_then(|b| serde_json::from_slice(&b).ok()) { *a.state::<St>().cfg.lock().unwrap() = c; }
            let m = Menu::with_items(app, &[&MenuItem::with_id(app, "open", "Ouvrir duoLOLGo", true, None::<&str>)?, &MenuItem::with_id(app, "quit", "Quitter", true, None::<&str>)?])?;
            TrayIconBuilder::new().icon(app.default_window_icon().unwrap().clone()).tooltip("duoLOLGo").menu(&m).show_menu_on_left_click(false)
                .on_menu_event(|a, e| match e.id.as_ref() { "open" => open(a), "quit" => a.exit(0), _ => {} })
                .on_tray_icon_event(|t, e| if let TrayIconEvent::Click { button: MouseButton::Left, button_state: MouseButtonState::Up, .. } = e { open(t.app_handle()) }).build(app)?;
            if !env::args().any(|x| x == "--range") { open(&a); }
            let (b, c, d) = (a.clone(), a.clone(), a.clone()); std::thread::spawn(move || update_loop(d)); std::thread::spawn(move || poll_loop(b)); std::thread::spawn(move || overlay_loop(c)); Ok(())
        })
        .on_window_event(|w, e| if let WindowEvent::CloseRequested { api, .. } = e { if w.label() == "main" { api.prevent_close(); let _ = w.hide(); } })
        .run(tauri::generate_context!()).expect("démarrage impossible");
}
